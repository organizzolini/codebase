output "kubeconfig" {
  description = "Kubeconfig of the read-only account."
  sensitive   = true
  value = yamlencode({
    apiVersion = "v1"
    kind       = "Config"
    clusters = [{
      name = "organizzolini"
      cluster = {
        server                       = var.server
        "certificate-authority-data" = var.certificate_authority_data
      }
    }]
    users = [{
      name = local.name
      user = { token = kubernetes_secret_v1.token.data["token"] }
    }]
    contexts = [{
      name = local.name
      context = {
        cluster   = "organizzolini"
        user      = local.name
        namespace = var.namespace
      }
    }]
    "current-context" = local.name
  })
}

output "port_forward_namespaces" {
  description = "Namespaces that have a port-forward Role."
  value       = keys(kubernetes_role_v1.port_forward)
}

output "readable_secret_names" {
  description = "Names of the Secrets the account may read."
  value       = flatten([for rule in kubernetes_role_v1.postgres.rule : rule.resource_names])
}
