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

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "subnet_ids" {
  description = "Subnet IDs for DB"
  type        = list(string)
}

variable "security_group_id" {
  description = "Security group for DB"
  type        = string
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
