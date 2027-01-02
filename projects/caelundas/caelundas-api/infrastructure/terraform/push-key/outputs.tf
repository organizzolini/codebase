output "secret_name" {
  description = "Name of the Secret with the key the API signs push notifications with."
  value       = kubernetes_secret_v1.push.metadata[0].name
}
