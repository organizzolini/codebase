output "name" {
  description = "Name of the Secret, which the cluster's postgres_reader role refers to."
  value       = kubernetes_secret_v1.reader.metadata[0].name
}
