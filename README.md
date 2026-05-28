# Conversational and Domain Knowledge RAG System

> [!NOTE]
> This project is under active development and will continue to expand with new features. Contributions are welcome.


This project aims to serve as an educational tool and a practical foundation for building a RAG system. It is deployable on AWS via Terraform IaC and designed to be scalable and event-driven.
The infrastructure now also provisions a static frontend on S3 behind CloudFront, and exposes backend API routes through the same CloudFront distribution.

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

It uses the Gin framework for routing. Generative AI and embeddings are provided by **either** a self-hosted [Ollama](https://ollama.com/) instance (local machine or remote server) **or** the Google Gemini SDK as a fallback when Ollama is unavailable. Only one of these providers needs to be configured for the conversational agent; the `AgentAdapter` interface can be extended for other models.

### AI providers

At bootstrap, the backend selects a single conversational provider:

| Provider | When used | Default models |
|----------|-----------|----------------|
| **Ollama** (preferred) | `OLLAMA_HOST` is set and the Ollama OpenAI-compatible API is reachable | `gemma4:e4b` (chat / reasoning), `nomic-embed-text` (embeddings) |
| **Gemini** (fallback) | Ollama is not configured or initialization fails | From Secrets Manager (`MODEL_ID`, e.g. `gemini-1.5-flash`) and `gemini-embedding-001` for embeddings |

Ollama is **not** provisioned by Terraform. Run it on your laptop, a VM, or any host reachable from Lambda (or your local Go process), pull the models above, then point the app at that host.

For deployed infrastructure, set the Terraform variable `ollama_host` (passed to Lambda as `OLLAMA_HOST`) in `variables.tf`. For local development, set the `OLLAMA_HOST` environment variable (see [backend/.env.example](backend/.env.example)).

Example:

```bash
# Terraform (AWS or LocalStack)
terraform apply -var='ollama_host=http://203.0.113.10:11434'

# Local Go process
export OLLAMA_HOST=http://localhost:11434
```

If you rely on Gemini instead, leave `ollama_host` unset (or empty `OLLAMA_HOST` locally) and provide a valid `gemini_api_key` in Terraform / Secrets Manager.

## Diagram

```mermaid
graph TD
    Client["Browser / Client"]
    Ollama["Ollama (local or remote)"]
    CDN["CloudFront Distribution"]
    S3["S3: Frontend Static Assets"]
    Gateway["API Gateway (/local stage)"]
    OAuth["OAuth Service"]
    Secrets["Secrets Manager"]

    subgraph AWS ["LocalStack / AWS"]
        CDN
        S3
        Gateway
        OAuth
        Secrets

        subgraph Network["VPC"]
            subgraph PrivateSubnets["Private Subnets"]
                AIKB["Lambda: AI Knowledge Base"]
                DB_Box["RDS Postgres (pgvector)"]
            end
        end
    end

    Client --> CDN
    CDN --> S3
    CDN -->|/api/*| Gateway
    Gateway --> OAuth
    Gateway --> AIKB
    AIKB --> Secrets
    AIKB -->|OLLAMA_HOST| Ollama
    AIKB --> DB_Box
```
## Technical Features

- Serverless architecture using AWS Lambda.
- RESTful API built with Gin.
- Static frontend hosting on S3 + CloudFront.
- Unified entrypoint via CloudFront (`/*` to frontend, `/api/*` to API Gateway).
- Ollama (local or remote) for chat, reasoning, and embeddings by default; Gemini SDK as fallback when Ollama is unavailable.
- Dependency injection using Google Wire.

## Features

- Basic conversational AI functionality (Ollama by default, or Gemini when Ollama is not available).
- Maintains user conversation history in Postgres/pgvector.
- Retrieves user related context using hybrid RAG, by applying Vector Cosine Similarity and BM25 search, as user conversational history is stored as Embeddings.

## Future Work

**Create a smart Conversational AI:**
In addition to retrieving similar user history, the plan is to implement a more advanced RAG flow that summarizes and retains durable context over longer conversations (for example user preferences and long-term conversation summaries).

**Enhance Frontend UX and delivery**
The React frontend is now infrastructure-backed (S3 + CloudFront). Next improvements include automated static asset upload/invalidation, better streaming UX, and richer chat/recommendation interactions.

**Create an agentic MCP layer**
Instead of using multiple endpoints per domain, the plan is to expose MCP servers and enable the AI to decide the best source and retrieval strategy.

## Setup and Run

### Prerequisites

- Terraform
- Go 1.24.0
- AWS account and AWS CLI v2
- AWS Secrets Manager
- LocalStack Ultimate (for local AWS emulation)
- [Ollama](https://ollama.com/) running locally or on a remote host (recommended), **or** a Google Gemini API key as fallback
- Models for Ollama: `gemma4:e4b`, `nomic-embed-text` (`ollama pull gemma4:e4b` and `ollama pull nomic-embed-text`)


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
3. Run Ollama locally or on a remote server, pull the default models, and note its base URL (for example `http://localhost:11434` or `http://your-server:11434`).

4. Plan and apply Terraform changes using your AWS profile (infrastructure only). Set `ollama_host` to your Ollama base URL so Lambda receives `OLLAMA_HOST`:
  ```bash
  AWS_PROFILE="PROFILE_NAME" make plan
  AWS_PROFILE="PROFILE_NAME" make apply -var='ollama_host=http://YOUR_OLLAMA_HOST:11434'
  ```
  Omit `-var='ollama_host=...'` only if you intend to use Gemini alone (set `gemini_api_key` accordingly).

  Terraform uses a local placeholder bootstrap at `.tf/assets/lambda/bootstrap.zip` only for initial Lambda creation.
  After creation, Lambda code fields are ignored by Terraform to avoid overwriting binaries deployed through Makefile/CI.

5. Deploy backend Lambda code separately via Makefile:
   ```bash
   AWS_PROFILE="PROFILE_NAME" make deploy-lambda
   ```
   Terraform provisions the Lambda resource, while this command builds and uploads the Go artifact.

6. Verify frontend/backend edge endpoints created by Terraform:
   ```bash
   cd .tf
   terraform output -raw frontend_bucket_name
   terraform output -raw frontend_cloudfront_domain_name
   terraform output -raw api_gateway_invoke_url
   ```
   `frontend_cloudfront_domain_name` is the public app entrypoint. CloudFront serves frontend files from S3 and forwards `/api/*` to API Gateway.

7. <a name="rds-migrations"></a>Run database migrations (first time or whenever DB schema changes).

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

8. ***[OPTIONAL]*** Load mock books data. To enable book recommendations, run migrations again with insertion env vars:

```bash
SECRETS_ARN="ai-agent-prod-secret-secrets" \
GIN_MODE=release \
DB_MIGRATIONS_PATH="$(pwd)/backend/migrations" \
DB_INSERTION_DOMAIN=book \
DB_INSERTION_FILEPATH="$(pwd)/backend/migrations/data/books.csv" \
go run ./backend/cmd/migrate
```

9. Deploy frontend static artifacts to the provisioned S3 bucket:
```bash
# Build frontend
cd frontend
npm install
npm run build

# Upload to S3 bucket from Terraform output
aws s3 sync dist/ "s3://$(cd ../.tf && terraform output -raw frontend_bucket_name)" --delete
```
After upload, open `https://$(cd .tf && terraform output -raw frontend_cloudfront_domain_name)`.

### Running Locally with LocalStack

You can run the full stack locally using LocalStack to emulate AWS services. Start LocalStack via CLI using `make localstack`; this enables persistence so data survives restarts.

1. Start Ollama (local or remote) and ensure `gemma4:e4b` and `nomic-embed-text` are available.

2. After setting up LocalStack credentials/profile, create the infrastructure with the helper targets (which use `tflocal`). Pass your Ollama URL via `ollama_host`:
   ```bash
    make linit
    make lplan
    make lapply -var='ollama_host=http://localhost:11434'
   ```

> [!TIP]
> You can plan and apply to local in the same command by using `make ldeploy`


3. Run database migrations using [the steps above](#rds-migrations)

4. Call the API via REST (API Gateway)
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

After running LocalStack, you can run the Go application directly on your machine. To bootstrap against AWS/LocalStack resources, provide `SECRETS_ARN` when starting the app. Set `OLLAMA_HOST` to your local or remote Ollama instance (same URL you use for Terraform's `ollama_host`). If Ollama is not reachable, the app falls back to Gemini using credentials from Secrets Manager.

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
        "GIN_MODE": "debug",
        "OLLAMA_HOST": "http://localhost:11434"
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
