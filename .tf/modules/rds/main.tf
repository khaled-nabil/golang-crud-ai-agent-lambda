terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.region
}

variable "region" {
  description = "AWS region"
  type        = string
  default     = "eu-central-1"
}

variable "db_name" {
  description = "Database name"
  type        = string
  default     = "aiagentdb"
}

variable "db_username" {
  description = "Database username"
  type        = string
  default     = "aiagentuser"
}

variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "subnet_ids" {
  description = "Subnet IDs for DB"
  type        = list(string)
}

variable "security_group_id" {
  description = "Security group for DB"
  type        = string
}

resource "aws_db_parameter_group" "pgvector" {
  family = "postgres17"
  name   = "pgvector-params"

  parameter {
    name  = "shared_preload_libraries"
    value = "pgvector"
  }
}

resource "aws_db_instance" "pgvector_db" {
  identifier             = "ai-agent-pgvector-db"
  engine                 = "postgres"
  engine_version         = "17"
  instance_class         = "db.t3.micro"
  allocated_storage      = 20
  db_name                = var.db_name
  username               = var.db_username
  password               = var.db_password
  parameter_group_name   = aws_db_parameter_group.pgvector.name
  vpc_security_group_ids = [var.security_group_id]
  db_subnet_group_name   = aws_db_subnet_group.pgvector.name
  publicly_accessible    = false
  skip_final_snapshot    = true
}

resource "aws_db_subnet_group" "pgvector" {
  name       = "pgvector-subnet-group"
  subnet_ids = var.subnet_ids
}

output "db_endpoint" {
  value = aws_db_instance.pgvector_db.endpoint
}

output "db_port" {
  value = aws_db_instance.pgvector_db.port
}
