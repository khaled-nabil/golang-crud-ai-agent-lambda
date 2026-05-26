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

variable "frontend_bucket_name" {
  description = "Optional S3 bucket name override for static frontend artifacts."
  type        = string
  default     = null
}

variable "frontend_price_class" {
  description = "CloudFront price class for frontend distribution."
  type        = string
  default     = "PriceClass_100"
}

variable "frontend_default_root_object" {
  description = "Default root object served by CloudFront for the frontend."
  type        = string
  default     = "index.html"
}

variable "frontend_use_oac" {
  description = "Use CloudFront OAC for private S3 access. Set false if LocalStack OAC behavior is unavailable."
  type        = bool
  default     = true
}

variable "ollama_host" {
  description = "Ollama host"
  type        = string
  default     = "http://remote-ollama-host:11434/"
}

variable "ollama_generative_model_id" {
  description = "Ollama Generative Model ID"
  type        = string
  default     = "gemma4:e4b"
}

variable "ollama_embedding_model_id" {
  description = "Ollama Emeddings Model ID"
  type        = string
  default     = "nomic-embed-text"
}

variable "gemini_api_key" {
  description = "Gemini API key"
  type        = string
  default     = "localstack-placeholder"
  sensitive   = true
}

variable "gemini_generative_model_id" {
  description = "Gemini Generative Model ID"
  type        = string
  default     = "gemini-1.5-flash"
}

variable "gemini_embedding_model_id" {
  description = "Gemini Emeddings Model ID"
  type        = string
  default     = "gemini-embedding-001"
}
