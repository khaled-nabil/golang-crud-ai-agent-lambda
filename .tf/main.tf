terraform {
  backend "s3" {
    bucket = "terraform-state"
    key    = "ai-agent/terraform.tfstate"
    region = "eu-central-1"
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    archive = {
      source = "hashicorp/archive"
    }
    null = {
      source = "hashicorp/null"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      app = "ai-agent-resources"
    }
  }
}

module "vpc" {
  source = "./modules/vpc"
}

module "rds" {
  source = "./modules/rds"

  region            = var.aws_region
  db_name           = var.db_name
  vpc_id            = module.vpc.vpc_id
  subnet_ids        = module.vpc.subnet_ids
  security_group_id = module.vpc.rds_security_group_id
}

module "ai_agent_secrets" {
  source     = "./modules/secret-manager"
  depends_on = [module.rds]

  function_name = var.function_name
  environment   = var.environment

  secret_name    = "${var.function_name}-${var.environment}-secret"
  gemini_api_key = var.gemini_api_key
  model_id       = var.model_id
  db_host        = module.rds.db_endpoint
  db_port        = module.rds.db_port
  db_name        = var.db_name
  db_username    = module.rds.db_username
  db_password    = module.rds.db_password
}

module "ollama_service" {
  source = "./modules/ollama-fargate"

  app_name                 = "ollama"
  environment              = var.environment
  aws_region               = var.aws_region
  vpc_id                   = module.vpc.vpc_id
  subnet_ids               = module.vpc.subnet_ids
  lambda_security_group_id = module.vpc.lambda_security_group_id
}

module "ai-agent-lambda" {
  source     = "./modules/lambda"
  depends_on = [module.ai_agent_secrets, module.ollama_service]

  function_name = var.function_name
  environment   = var.environment
  aws_region    = var.aws_region

  app_name     = "ai-agent"
  go_app_path  = "${path.module}/../backend"
  go_app_entry = "/cmd/lambda-handler/main.go"
  binary_path  = "${path.module}/../backend/.build/bootstrap"
  archive_path = "${path.module}/../backend/.build/archive.zip"

  secrets_arn = module.ai_agent_secrets.secret_arn
  ollama_host = module.ollama_service.service_url

  vpc_subnet_ids         = module.vpc.subnet_ids
  vpc_security_group_ids = [module.vpc.lambda_security_group_id]
}

module "ai_agent_api_gateway" {
  source     = "./modules/api-gateway"
  depends_on = [module.ai-agent-lambda]

  api_name             = "ai-agent-api"
  stage_name           = "local"
  lambda_function_name = module.ai-agent-lambda.function_name
  lambda_invoke_arn    = module.ai-agent-lambda.invoke_arn
  aws_region           = var.aws_region
}

module "frontend_static_site" {
  source = "./modules/s3-cloudfront-frontend"

  app_name                 = "agent-frontend"
  environment              = var.environment
  frontend_bucket_name     = var.frontend_bucket_name
  api_gateway_rest_api_id  = module.ai_agent_api_gateway.rest_api_id
  api_gateway_stage_name   = module.ai_agent_api_gateway.stage_name
  api_gateway_region       = var.aws_region
}
