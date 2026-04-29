# Conversational and Domain Knowledge RAG System

> [!NOTE]
> This project is under active development and will continue to expand with new features. Contributions are welcome.


This project aims to serve as an educational tool and a practical foundation for building a RAG system. It is deployable on AWS via Terraform IaC and designed to be scalable and event-driven.

The end goal is to create a conversational AI with memory of users' past conversations. In addition, it supports domain data as structured information to power a recommendation-oriented RAG workflow. The system is intended to remember user preferences and past interactions to provide richer responses and better recommendations.

**Conversational AI**
This component stores and maintains user chat history for a conversational AI system. It is designed to support a multi-dimensional RAG approach where important user information is retained and injected back into future prompts.
Past conversations are embedded and re-introduced into the context window based on similarity scoring to keep conversations coherent and personalized.
This is still experimental and needs improvements, as there are multiple ways to inject information and history.

**Domain knowledge base**
On top of chat memory, the system includes a domain knowledge base used to store and retrieve information for a specific domain. This enables domain-aware Q&A and recommendations aligned with user preferences.

As an example here, we would have a domain of books, where we would store information about books, and use it to answer questions and generate recommendations about books.
The current collection we're using is provided by [Kaggle as 7k Books](https://www.kaggle.com/datasets/dylanjcastillo/7k-books-with-metadata/data).

The system is built to be extensible, so more domains can be added over time (for example movies, music, and more).

## Technical Information

This project is a serverless AI agent built with Go and deployed on AWS Lambda using [Lambda Adapter Layer](https://github.com/awslabs/aws-lambda-web-adapter). This removes the need for an always-on server, supports scale-on-demand infrastructure, and shifts costs to a per-invocation model. Thanks to the Lambda adapter, the service can also run as a regular web service (for example in Docker or Kubernetes).

It uses the Gin framework for routing and integrates with Google's Gemini AI model, but the AI Interface can be extended and integrated with other AI models as well.


## Diagram

```mermaid
graph TD
    %% Nodes
    Client["Client"]
    Gateway["Gateway"]
    OAuth["OAuth Service"]
    Secrets["Secrets Manager"]
    AIKB["AI Knowledge Base"]
    
    subgraph Localstack_AWS ["Localstack/AWS"]
        Gateway
        OAuth
        Secrets
        
        subgraph Lambda ["Lambda"]
            AIKB
        end
        
        subgraph Database_Group ["Postgres DB"]
            DB_Box["Postgres DB"]
            ChatHistory["Chat History"]
            Embeddings["Embeddings"]
            DomainModel["Domain Model"]
        end
    end

    %% Connections
    Client --> Gateway
    Gateway --> OAuth
    Gateway --> AIKB
    AIKB --> Secrets
    AIKB --> DB_Box
```
## Technical Features

- Serverless architecture using AWS Lambda.
- RESTful API built with Gin.
- Integration with Google Gemini AI model for conversational capabilities.
- Dependency injection using Google Wire.

## Features

- Basic conversational AI functionality (using Gemini).
- Maintains user conversation history in Postgres/pgvector.
- Retrieves user related context using hybrid RAG, by applying Vector Cosine Similarity and BM25 search, as user conversational history is stored as Embeddings.

## Future Work

**Create a smart Conversational AI:**
In addition to retrieving similar user history, the plan is to implement a more advanced RAG flow that summarizes and retains durable context over longer conversations (for example user preferences and long-term conversation summaries).

**Develop a Frontend React application.**
Implement a React frontend to chat with the model and render the results. In terms of user experience, we'll provide answer streaming when possible, otherwise show model's thinking so the user is getting feedback of the generation process.

**Create an agentic MCP layer**
Instead of using multiple endpoints per domain, the plan is to expose MCP servers and enable the AI to decide the best source and retrieval strategy.

## Setup and Run

### Prerequisites

- Terraform
- Go 1.24.0
- AWS account and AWS CLI v2
- AWS Secrets Manager
- LocalStack Ultimate (for local AWS emulation)
- Google Gemini API Key


> [!TIP]
> To run the full stack locally, [LocalStack Ultimate](https://www.localstack.cloud/) is required because some services used by this project are not available in the Free tier.

### Configuration (AWS cloud)

1. Configure your AWS environment if not already done, preferably using AWS CLI V2 with SSO:
  ```bash
  aws configure sso
  ```
2. Initialize Terraform resources:
  ```bash
  make init
  ```
3. Plan and apply Terraform changes using your AWS profile:
  ```bash
  AWS_PROFILE="PROFILE_NAME" make plan
  AWS_PROFILE="PROFILE_NAME" make apply
  ```

4. <a name="rds-migrations"></a>Run database migrations (first time or whenever DB schema changes).

   You can either use VSCode or run the migrate command directly.

   **Option A – VSCode launch config**

   You can use the existing `Migrate` configuration in `.vscode/launch.json`, or adapt it as needed:

   ```jsonc
   {
    "version": "0.2.0",
     "configurations": [
       {
         "name": "Migrate",
         "type": "go",
         "request": "launch",
         "mode": "auto",
         "program": "${workspaceFolder}/backend/cmd/migrate/main.go",
         "env": {
          "SECRETS_ARN": "ai-agent-dev-secret-secrets", // update if your secret name differs
          "GIN_MODE": "debug",
          "DB_MIGRATIONS_PATH": "${workspaceFolder}/backend/migrations"
         }
       }
     ]
   }
   ```

   **Option B – CLI**

   From the project root:

   ```bash
   SECRETS_ARN="ai-agent-prod-secret-secrets" \
   GIN_MODE=release \
   DB_MIGRATIONS_PATH="$(pwd)/backend/migrations" \
   go run ./backend/cmd/migrate
   ```

After migrations complete successfully, the backend schema is ready.

5. ***[OPTIONAL]*** Load mock books data. To enable book recommendations, run migrations again with insertion env vars:

```bash
SECRETS_ARN="ai-agent-prod-secret-secrets" \
GIN_MODE=release \
DB_MIGRATIONS_PATH="$(pwd)/backend/migrations" \
DB_INSERTION_DOMAIN=book \
DB_INSERTION_FILEPATH="$(pwd)/backend/migrations/data/books.csv" \
go run ./backend/cmd/migrate
```

### Running Locally with LocalStack

You can run the full stack locally using LocalStack to emulate AWS services. Start LocalStack via CLI using `make localstack`; this enables persistence so data survives restarts.

1. After setting up LocalStack credentials/profile, create the infrastructure with the helper targets (which use `tflocal`):
   ```bash
    make linit
    make lplan
    make lapply
   ```

> [!TIP]
> You can plan and apply to local in the same command by using `make ldeploy`


2. Run database migrations using [the steps above](#rds-migrations)

3. Call the API via REST (API Gateway)
   The stack exposes the Lambda through API Gateway. Get the base URL from Terraform (run from the project root). LocalStack uses the `/_aws/execute-api/<api_id>/<stage>` path:
   ```bash
   cd .tf && tflocal output -raw localstack_invoke_url
   ```
   Then call your endpoints (append the path to the base URL):
   ```bash
   # Health check
   curl "$(cd .tf && tflocal output -raw localstack_invoke_url)/api/v1/health"

   # Chat endpoint (replace <BASE_URL> with the output from above)
   curl -X POST "<BASE_URL>/api/v1/chat" \
     -H "Content-Type: application/json" \
     -d '{"message": "Hello, how are you?", "user_id": "754778bb-e286-4d26-8b32-77c939f5ee59"}'
   ```

### Running Locally for Development

After running LocalStack, you can run the Go application directly on your machine. To bootstrap against AWS/LocalStack resources, provide `SECRETS_ARN` when starting the app.

Because this project uses [aws-lambda-web-adapter](https://github.com/awslabs/aws-lambda-web-adapter), the service can run standalone as an HTTP server and not only as Lambda.

#### Running in VS Code

Use `.vscode/launch.json` to run the application via the IDE.

Adapt the config below to your environment variables.

```jsonc
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Run Service",
      "type": "go",
      "request": "launch",
      "mode": "auto",
      "program": "${workspaceFolder}/backend/cmd/main.go",
      "env": {
        "SECRETS_ARN": "ai-agent-dev-secret-secrets",
        "GIN_MODE": "debug"
      }
    }
  ]
}
```

#### Running via CLI

Run the service:

```bash
SECRETS_ARN="ai-agent-dev-secret-secrets" \
GIN_MODE=debug \
  go run ./backend/cmd/main.go
```

Once running, call the local HTTP endpoint (port depends on your Gin setup and adapter config), for example:

```bash
curl http://localhost:8080/api/v1/health
```

## API Quick Reference

Base path: `/api/v1`

- `GET /health` - service health check
- `POST /chat` - chat with conversation history
- `POST /book` - create a book entry
- `GET /book/recommendations?prompt=...` - get AI-powered book recommendations

Example chat request:

```bash
curl -X POST "http://localhost:8080/api/v1/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Recommend me a sci-fi book with strong worldbuilding",
    "user_id": "754778bb-e286-4d26-8b32-77c939f5ee59"
  }'
```
