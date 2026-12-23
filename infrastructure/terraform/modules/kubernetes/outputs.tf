output "platform_namespace" {
  description = "Name of the platform namespace (`organizzolini`)."
  value       = kubernetes_namespace_v1.organizzolini.metadata[0].name
}

output "backups_secret_name" {
  description = "Name of the Postgres backups Secret in the platform namespace."
  value       = module.postgres_backups_secret.name
}

output "pull_secret_name" {
  description = "Name of the image-pull Secret in the organizzolini namespace, which the Postgres cluster names in its imagePullSecrets."
  value       = module.postgres_pull_secret.name
}

output "postgres_reader_secret_name" {
  description = "Name of the Secret with the Postgres cluster's read-only login, in the platform namespace."
  value       = module.postgres_reader_secret.name
}
