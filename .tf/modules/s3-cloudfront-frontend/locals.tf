locals {
  bucket_name = coalesce(var.frontend_bucket_name, "${var.app_name}-${var.environment}-frontend")

  common_tags = merge(
    {
      Application = var.app_name
      Environment = var.environment
    },
  )
}