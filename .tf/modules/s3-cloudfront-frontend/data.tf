data "aws_iam_policy_document" "s3_policy_document" {
  statement {
    sid     = "S3GetObjectForCloudFront"
    effect  = "Allow"
    actions = ["s3:GetObject"]

    resources = ["${aws_s3_bucket.frontend.arn}/*"]

    principals {
      type        = "AWS"
      identifiers = [aws_cloudfront_distribution.this.arn]
    }
  }
}