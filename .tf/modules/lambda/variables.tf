variable "function_name" {
  description = "The name of the Lambda function."
  type        = string
}

variable "handler" {
  description = "The handler for the Lambda function."
  type        = string
  default     = "bootstrap"
}

variable "runtime" {
  description = "The runtime for the Lambda function."
  type        = string
  default     = "provided.al2023"
}

variable "go_app_path" {
  description = "The path to the Lambda function source code."
  type        = string
}

variable "go_app_entry" {
  description = "The entry point for the Go application."
  type        = string
}

variable "binary_path" {
  description = "The output path for the zipped Lambda function."
  type        = string
}

variable "archive_path" {
  description = "The path to the Lambda function archive."
  type        = string
}

variable "app_name" {
  description = "The name of the application."
  type        = string
}

variable "environment" {
  description = "The environment for the application."
  type        = string
}

variable "memory_size" {
  description = "The amount of memory allocated to the Lambda function."
  type        = number
  default     = 128
}

variable "secrets_arn" {
  description = "The ARN of the secret in AWS Secrets Manager."
  type        = string
}

variable "gin_mode" {
  description = "The Gin mode for the application (debug, release, test)."
  type        = string
  default     = "release"
}

variable "aws_region" {
  description = "The AWS region where resources will be deployed."
  type        = string
}

variable "ollama_host" {
  description = "Ollama server host URL."
  type        = string
  default     = "http://ollama:11434"
}

variable "vpc_subnet_ids" {
  description = "List of subnet IDs for the Lambda function VPC configuration."
  type        = list(string)
  default     = []
}

variable "vpc_security_group_ids" {
  description = "List of security group IDs for the Lambda function VPC configuration."
  type        = list(string)
  default     = []
}
