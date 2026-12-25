output "namespace" {
  description = "Name of the namespace the project's workloads run in."
  value       = kubernetes_namespace_v1.application.metadata[0].name
}

output "role" {
  description = "Name of the database role the password belongs to."
  value       = local.role
}

output "reader_secret_name" {
  description = "Name of the Secret with the project's read-only login, in the platform namespace."
  value       = kubernetes_secret_v1.reader.metadata[0].name
}
