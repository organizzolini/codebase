output "namespace" {
  description = "Name of the namespace the project's workloads run in."
  value       = module.database.namespace
}

output "role" {
  description = "Name of the database role the password belongs to."
  value       = module.database.role
}

output "reader_secret_name" {
  description = "Name of the Secret with the project's read-only login, in the platform namespace."
  value       = module.database.reader_secret_name
}
