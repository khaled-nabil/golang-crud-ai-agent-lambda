resource "aws_ecs_cluster" "ollama_cluster" {
  name = "${var.app_name}-${var.environment}-cluster"
}

resource "aws_iam_role" "task_execution_role" {
  name = "${var.app_name}-${var.environment}-ecs-task-execution-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "task_execution_role_policy" {
  role       = aws_iam_role.task_execution_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_service_discovery_private_dns_namespace" "ollama_namespace" {
  name        = var.namespace_name
  description = "Private DNS namespace for Ollama ECS service discovery"
  vpc         = var.vpc_id
}

resource "aws_service_discovery_service" "ollama_service" {
  name = var.service_name

  dns_config {
    namespace_id   = aws_service_discovery_private_dns_namespace.ollama_namespace.id
    routing_policy = "MULTIVALUE"

    dns_records {
      type = "A"
      ttl  = 30
    }
  }
}

resource "aws_security_group" "ollama_service_sg" {
  name_prefix = "ollama-sg-"
  description = "Security group for the Ollama Fargate service"
  vpc_id      = var.vpc_id

  ingress {
    description     = "Allow Lambda access to Ollama"
    from_port       = var.container_port
    to_port         = var.container_port
    protocol        = "tcp"
    security_groups = [var.lambda_security_group_id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_ecs_task_definition" "ollama_task" {
  family                   = "${var.app_name}-${var.environment}-task"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = var.task_cpu
  memory                   = var.task_memory
  execution_role_arn       = aws_iam_role.task_execution_role.arn
  task_role_arn            = aws_iam_role.task_execution_role.arn

  container_definitions = jsonencode([
    {
      name      = "ollama"
      image     = var.container_image
      essential = true
      portMappings = [
        {
          containerPort = var.container_port
          hostPort      = var.container_port
          protocol      = "tcp"
        }
      ]
      healthCheck = {
        command     = ["CMD-SHELL", "curl -f http://localhost:${var.container_port}/v1/health || exit 1"]
        interval    = 30
        retries     = 3
        startPeriod = 30
        timeout     = 5
      }
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = "/ecs/${var.app_name}-${var.environment}"
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "ollama"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "ollama_service" {
  name            = var.service_name
  cluster         = aws_ecs_cluster.ollama_cluster.id
  launch_type     = "FARGATE"
  task_definition = aws_ecs_task_definition.ollama_task.arn
  desired_count   = var.desired_count

  network_configuration {
    subnets          = var.subnet_ids
    security_groups  = [aws_security_group.ollama_service_sg.id]
    assign_public_ip = false
  }

  service_registries {
    registry_arn = aws_service_discovery_service.ollama_service.arn
  }
}
