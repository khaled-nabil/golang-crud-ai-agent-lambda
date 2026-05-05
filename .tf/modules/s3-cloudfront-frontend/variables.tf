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

variable "api_gateway_rest_api_id" {
  description = "API Gateway REST API ID used to route /api/* through CloudFront."
  type        = string
  default     = null
}

variable "api_gateway_stage_name" {
  description = "API Gateway stage name used as CloudFront origin_path."
  type        = string
  default     = null
}

variable "api_gateway_region" {
  description = "AWS region for the API Gateway execute-api domain."
  type        = string
  default     = null
}
