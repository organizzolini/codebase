output "namespace" {
  description = "Name of the namespace the Enumerunt workloads run in."
  value       = kubernetes_namespace_v1.enumerunt.metadata[0].name
}

output "role" {
  description = "Name of the database role the password belongs to."
  value       = local.role
}
