# Conversational and Domain Knowledge RAG System

> [!NOTE]
> This project is currently still under development in incorporate more features. Please check again in the future for when it is more future rich. Alternatively, you're welcome to also contribute to the project.


This projects aims to serve as an educational tool, or a foundation for a RAG system. The system is deployable on AWS via Terraform IaC, and setup to be scalable and event driven.

The end goal, is create a conversational AI with memory of user's past conversations, in addition, it will support domain models as structured data, to provide a RAG recommendation system. The system will remember users' preferences, conversations, and use them along to provide better matching recommendations or return richer conversations.

**Conversational AI**
Contain and maintain user history for conversational AI chat system. It would store user's chat with the AI to build robust multi-dimentional RAG system. Such system would use LLM to store important user information, to later inject in conversation's context to make better user informed decisons.
In addition, to embeds past conversations, and inject them into context window based on similarity scoring, this aims to also make the conversation more flowy.
This is still experimental and needs improvements, as there are multiple ways to inject information and history.

**Domain knowledge base**
On top, we would have a knowledge base system, which would be used to store and retrieve information about a specific domain. That would be used to answer questions and generate recommendations from the knowledge base focusing on the user's preferences.

As an example here, we would have a domain of books, where we would store information about books, and use it to answer questions and generate recommendations about books.
The current collection we're using is provided by [Kaggle as 7k Books](https://www.kaggle.com/datasets/dylanjcastillo/7k-books-with-metadata/data).

The system is build however to be extensible, and we can add more domains to it, such as movies, music, etc.

## Technical Information

This project is a serverless AI agent built with Go and deployed on AWS Lambda using [Lambda Adapter Layer](https://github.com/awslabs/aws-lambda-web-adapter). This elvate the cost of a running server, supports a scalable infrastructure, and moves the pricing the model to per invokation. However, thanks to the `Lambda Adapter Layer`, it can also simply be run as own service in Docker or Kubernetes Cluster.

It uses the Gin framework for routing and integrates with Google's Gemini AI model, but the AI Interface can be extended and integrated with other AI models as well.


## Diagram

```mermaid
graph TD
    %% Nodes
    Client["Client"]
    Gateway["Gateway"]
    OAuth["0Auth Service"]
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
In addition to providing chat history using user's similar history. We'll implement a more advanced RAG system that summarizes and retains important context over longer conversations, such as user preferences, and summary of conversations.

**Develop a Frontend React application.**
Implement a React frontend to chat with the model and render the results. In terms of user experience, we'll provide answer streaming when possible, otherwise show model's thinking so the user is getting feedback of the generation process.

**Create an agentic MCP layer**
Instead of using multiple endpoints per domain, we'll implement MCP servers and enable the AI to determine the source of the information and the retreival.

## Setup and Run

### Prerequisites

- Terraform
- Go 1.24.0
- AWS Lambda Go
- AWS Secret Manager
- Localstack Ultimate (for local environment deployment)
- Google Gemini API Key


> [!TIP]
> To run the project locally, we require [Localstack Ultimate edition](https://www.localstack.cloud/), as the Free (Hobby) version doesn't support all the services required. Alternatively, you may opt out to only deploying the free services (Lambda, secrets Manager..etc) and boostrapping it with local Ollama server for example.

### Configuration (AWS cloud)

1. Configure your AWS environment if not already done, preferably using AWS CLI V2 with SSO:
  ```bash
  aws configure sso
  ```
2. Initialise Terraform resources:
  ```bash
  make init
  ```
3. Plan and apply Terraform changes using your AWS profile:
  ```bash
  AWS_PROFILE="PROFILE_NAME" make plan
  AWS_PROFILE="PROFILE_NAME" make apply
  ```

4. <a name="rds-migrations"></a>Run database migrations (first time or when the DB schema changes).

   You can either use VSCode or run the migrate command directly.

   **Option A – VSCode launch config**

   Add the following configuration to your `.vscode/launch.json` (or adapt the existing one) and run the `Migrate` config once:

   ```jsonc
   {
     "version": "1.0.0",
     "configurations": [
       {
         "name": "Migrate",
         "type": "go",
         "request": "launch",
         "mode": "auto",
         "program": "${workspaceFolder}/backend/cmd/migrate/main.go",
         "env": {
           "SECRETS_ARN": "ai-agent-dev-secret-secrets", // update to secret name if changed on Production
           "GIN_MODE": "debug", // set to 'release' on Production
           "DB_MIGRATIONS_PATH": "${workspaceFolder}/migrations"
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
   DB_MIGRATIONS_PATH="$(pwd)/migrations" \
     go run ./backend/cmd/migrate
   ```

Now the database is migrated, the application is deployed on AWS Lambda and ready to use.

5. ***[OPTIONAL]*** Load mock books collection data. In order to use the book recommendations, we need to insert the collection of books in the database, along with their embeddings. To do so, run the migration script again, but this those two additional environment variables:

```jsonc
  {
    "DB_INSERTION_DOMAIN": "book",
    "DB_INSERTION_FILEPATH": "${workspaceFolder}/backend/migrations/data/books.csv"
  }
   ```

```bash
  DB_INSERTION_DOMAIN=book
  DB_INSERTION_FILEPATH=$(pwd)/backend/migrations/data/books.csv
```

### Running Locally with LocalStack

You can run the full stack locally using LocalStack to emulate AWS services. You can do so by using Localstack docker container, or through the CLI. To run through the CLI you make use `make localstack`, which sets persistance, so the data is preserved upon exit/crash.

1. After setting up your Localstack credentials and profile, you may now create the infra. To do so, you may use the utility functions, which use `tflocal` by default:
   ```bash
    make linit
    make lplan
    make lapply
   ```

> [!TIP]
> You can plan and apply to local in the same command by using `make ldeploy`


2. Run database migrations, you can do so using [those steps](#rds-migrations)

3. Call the API via REST (API Gateway)
   The stack exposes the Lambda through API Gateway. Get the base URL from Terraform (run from the project root). LocalStack uses the `/_aws/execute-api/<api_id>/<stage>` path:
   ```bash
   cd .tf && tflocal output -raw localstack_invoke_url && cd ..
   ```
   Then call your endpoints (append the path to the base URL):
   ```bash
   # Health check
   curl "$(cd .tf && tflocal output -raw localstack_invoke_url)/api/v1/health"

   # Send a message (replace <BASE_URL> with the output from above)
   curl -X POST "<BASE_URL>/api/v1/send" \
     -H "Content-Type: application/json" \
     -d '{"message": "Hello, how are you?", "user_id": "754778bb-e286-4d26-8b32-77c939f5ee59"}'
   ```

### Running Locally for developement

Following the steps above to run Localstack locally, you may run the Go application also locally. To boostrap it with localstack, you should provide the environment variable `SECRETS_ARN` in the run command.

Since we're using [aws-lambda-web-adapter](https://github.com/awslabs/aws-lambda-web-adapter), the service is able to run also standalone not just as a lambda.

#### Running VSCode

In VSCode, you may defined a `launch.json` config file, which makes you able to run the application locally via the IDE.

Adapt the config below to match your set Environment variables.

```jsonc
{
  "version": "1.0.0",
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
