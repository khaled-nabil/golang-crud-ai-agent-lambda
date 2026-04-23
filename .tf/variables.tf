variable "aws_region" {
  description = "The AWS region to deploy the resources to."
  type        = string
  default     = "eu-central-1"
}

variable "function_name" {
  description = "The name of the Lambda function."
  type        = string
  default     = "ai-agent"
}

variable "environment" {
  description = "The environment (e.g., dev, prod)."
  type        = string
  default     = "dev"
}

variable "db_name" {
  description = "Database name"
  type        = string
  default     = "aiagentdb"
}

variable "gemini_api_key" {
  description = "Gemini API key"
  type        = string
  default     = "localstack-placeholder"
  sensitive   = true
}

variable "model_id" {
  description = "Model ID"
  type        = string
  default     = "gemini-1.5-flash"
}
