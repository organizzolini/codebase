output "name" {
  description = "Name of the namespace the Meanderaw workloads run in."
  value       = kubernetes_namespace_v1.meanderaw.metadata[0].name
}
