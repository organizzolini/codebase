output "name" {
  description = "Name of the namespace the Lexico workloads run in."
  value       = kubernetes_namespace_v1.lexico.metadata[0].name
}
