output "name" {
  description = "Name of the Secret, which the Cluster's imagePullSecrets refers to."
  value       = kubernetes_secret_v1.image_pull.metadata[0].name
}
