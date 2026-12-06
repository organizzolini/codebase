output "name" {
  description = "Name of the namespace the application's workloads run in."
  value       = kubernetes_namespace_v1.application.metadata[0].name
}
