variable "app_name" {
  description = "Application name used for resource naming."
  type        = string
}

variable "environment" {
  description = "Environment name used for resource naming."
  type        = string
}

variable "frontend_bucket_name" {
  description = "Optional S3 bucket name override for frontend assets."
  type        = string
  default     = null
}
