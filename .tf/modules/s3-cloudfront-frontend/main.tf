resource "aws_cloudfront_origin_access_identity" "this" {
  comment = "origin_access_identity"
}

resource "aws_cloudfront_distribution" "this" {

  origin {
    domain_name = aws_s3_bucket.frontend.bucket_regional_domain_name
    origin_id   = aws_s3_bucket.frontend.bucket_regional_domain_name
    s3_origin_config {
      origin_access_identity = aws_cloudfront_origin_access_identity.this.cloudfront_access_identity_path
    }
  }

  dynamic "origin" {
    for_each = (
      var.api_gateway_rest_api_id != null &&
      var.api_gateway_stage_name != null &&
      var.api_gateway_region != null
    ) ? [1] : []

    content {
      domain_name = "${var.api_gateway_rest_api_id}.execute-api.${var.api_gateway_region}.amazonaws.com"
      origin_id   = "apigw-${var.api_gateway_rest_api_id}"
      origin_path = "/${var.api_gateway_stage_name}"

      custom_origin_config {
        http_port              = 80
        https_port             = 443
        origin_protocol_policy = "https-only"
        origin_ssl_protocols   = ["TLSv1.2"]
      }
    }
  }

  enabled             = true
  is_ipv6_enabled     = true
  comment             = "${var.app_name}-${var.environment}-frontend"
  default_root_object = "index.html"

  default_cache_behavior {
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]
    target_origin_id           = aws_s3_bucket.frontend.bucket_regional_domain_name

    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
  }

  dynamic "ordered_cache_behavior" {
    for_each = (
      var.api_gateway_rest_api_id != null &&
      var.api_gateway_stage_name != null &&
      var.api_gateway_region != null
    ) ? [1] : []

    content {
      path_pattern     = "/api/*"
      target_origin_id = "apigw-${var.api_gateway_rest_api_id}"

      allowed_methods = ["GET", "HEAD", "OPTIONS", "PUT", "PATCH", "POST", "DELETE"]
      cached_methods  = ["GET", "HEAD", "OPTIONS"]

      forwarded_values {
        query_string = true
        headers      = ["Authorization", "Content-Type", "Origin", "Accept"]

        cookies {
          forward = "all"
        }
      }

      min_ttl                = 0
      default_ttl            = 0
      max_ttl                = 0
      viewer_protocol_policy = "redirect-to-https"
      compress               = true
    }
  }

  custom_error_response {
    error_code            = 403
    error_caching_min_ttl = 0
    response_code         = 200
    response_page_path    = "/index.html"
  }

  custom_error_response {
    error_code            = 404
    error_caching_min_ttl = 0
    response_code         = 200
    response_page_path    = "/index.html"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }

  tags = local.common_tags
}