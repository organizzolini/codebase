output "name" {
  description = "Name of the Secret, which a service account or a Cluster names to pull with it."
  value       = kubernetes_secret_v1.image_pull.metadata[0].name
}

output "namespace" {
  description = "Namespace the Secret is in, which must be that of the pods that pull with it."
  value       = kubernetes_secret_v1.image_pull.metadata[0].namespace
}
