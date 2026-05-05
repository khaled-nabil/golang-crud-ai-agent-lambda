output "bucket_name" {
  description = "S3 bucket name that stores frontend artifacts."
  value       = aws_s3_bucket.frontend.bucket
}

output "bucket_arn" {
  description = "S3 bucket ARN."
  value       = aws_s3_bucket.frontend.arn
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID for the frontend."
  value       = aws_cloudfront_distribution.this.id
}

output "cloudfront_domain_name" {
  description = "CloudFront domain name to access the frontend."
  value       = aws_cloudfront_distribution.this.domain_name
}
