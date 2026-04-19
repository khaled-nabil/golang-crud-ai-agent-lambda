resource "aws_secretsmanager_secret" "ai_agent_secrets" {
  name = "${var.secret_name}-secrets"

  tags = {
    Name        = var.function_name
    Environment = var.environment
  }
}

resource "aws_secretsmanager_secret_version" "ai_agent_secrets" {
  secret_id     = aws_secretsmanager_secret.ai_agent_secrets.id
  secret_string = jsonencode({
    GEMINI_API_KEY = var.gemini_api_key
    MODEL_ID       = var.model_id
    DB_HOST        = var.db_host
    DB_PORT        = var.db_port
    DB_NAME        = var.db_name
    DB_USER        = var.db_username
    DB_PASSWORD    = var.db_password
  })
}
