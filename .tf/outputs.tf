output "localstack_invoke_url" {
  description = "Base URL for LocalStack REST API. Append path e.g. /api/v1/health."
  value       = module.ai_agent_api_gateway.localstack_invoke_url
}

output "ollama_service_url" {
  description = "URL for the Ollama service running on Fargate via service discovery."
  value       = module.ollama_service.service_url
}

output "api_gateway_invoke_url" {
  description = "Base URL for API Gateway (AWS). Append path e.g. /api/v1/health."
  value       = module.ai_agent_api_gateway.invoke_url
}

output "frontend_bucket_name" {
  description = "S3 bucket name for static frontend assets."
  value       = module.frontend_static_site.bucket_name
}

output "frontend_cloudfront_distribution_id" {
  description = "CloudFront distribution ID for static frontend."
  value       = module.frontend_static_site.cloudfront_distribution_id
}

output "frontend_cloudfront_domain_name" {
  description = "CloudFront domain name serving the static frontend."
  value       = module.frontend_static_site.cloudfront_domain_name
}

output "lambda_function_url" {
  description = "The URL of the Lambda function."
  value       = module.ai-agent-lambda.lambda_function_url
}

output "db_endpoint" {
  value = module.rds.db_endpoint
}

output "db_port" {
  value = module.rds.db_port
}

output "user_pool_id" {
  value = module.cognito.user_pool_id
}

output "user_pool_client_id" {
  value = module.cognito.user_pool_client_id
}
