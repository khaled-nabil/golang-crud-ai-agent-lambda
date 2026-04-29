variable "function_name" {
  description = "The name of the Lambda function."
  type        = string
}

variable "environment" {
  description = "The environment for the secret."
  type        = string
}

variable "secret_name" {
  description = "The name of the secret in AWS Secrets Manager."
  type        = string
}

variable "secret_string" {
  description = "Initial secret value (JSON). Default placeholder for local dev; in AWS set via CLI/console or override."
  type        = string
  default     = "{\"GEMINI_API_KEY\":\"localstack-placeholder\",\"MODEL_ID\":\"gemini-1.5-flash\"}"
  sensitive   = true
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

variable "db_host" {
  description = "DB host"
  type        = string
}

variable "db_port" {
  description = "DB port"
  type        = string
}

variable "db_name" {
  description = "DB name"
  type        = string
  default     = "aiagentdb"
}

variable "db_username" {
  description = "DB username"
  type        = string
}

variable "db_password" {
  description = "DB password"
  type        = string
  sensitive   = true
}
