variable "app_name" {
  description = "The name of the application."
  type        = string
}

variable "environment" {
  description = "The deployment environment."
  type        = string
}

variable "vpc_id" {
  description = "VPC ID for the Ollama service."
  type        = string
}

variable "subnet_ids" {
  description = "Subnets for the Ollama service."
  type        = list(string)
}

variable "lambda_security_group_id" {
  description = "Lambda security group ID allowed to access Ollama."
  type        = string
}

variable "service_name" {
  description = "The ECS service name for Ollama."
  type        = string
  default     = "ollama-service"
}

variable "namespace_name" {
  description = "Private DNS namespace for Ollama service discovery."
  type        = string
  default     = "ollama.local"
}

variable "container_image" {
  description = "Container image for the Ollama service."
  type        = string
  default     = "q1ltd/ollama-nomic-embed-text:latest"
}

variable "container_port" {
  description = "Container port used by Ollama."
  type        = number
  default     = 11434
}

variable "task_cpu" {
  description = "Task CPU units."
  type        = number
  default     = 512
}

variable "task_memory" {
  description = "Task memory in MB."
  type        = number
  default     = 1024
}

variable "desired_count" {
  description = "Number of Fargate tasks to run."
  type        = number
  default     = 1
}

variable "aws_region" {
  description = "AWS region for logs and ECS configuration."
  type        = string
}
