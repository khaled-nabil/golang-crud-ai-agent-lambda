output "service_url" {
  description = "The HTTP URL for the Ollama service using service discovery."
  value       = "http://${aws_service_discovery_service.ollama_service.name}.${aws_service_discovery_private_dns_namespace.ollama_namespace.name}:${var.container_port}"
}

output "service_name" {
  description = "The service discovery name for the Ollama service."
  value       = aws_service_discovery_service.ollama_service.name
}

output "cluster_id" {
  description = "The ECS cluster ID."
  value       = aws_ecs_cluster.ollama_cluster.id
}
