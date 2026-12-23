terraform {
  required_version = ">= 1.7"

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 3.5"
    }
  }
}

# The read-only credential a namespace pulls the private ghcr.io images with. The caller hands
# it to its pods.
resource "kubernetes_secret_v1" "image_pull" {
  metadata {
    name      = "ghcr-pull"
    namespace = var.namespace
  }

  type = "kubernetes.io/dockerconfigjson"

  data = {
    ".dockerconfigjson" = jsonencode({
      auths = {
        "ghcr.io" = {
          username = var.registry_username
          password = var.registry_token
          auth     = base64encode("${var.registry_username}:${var.registry_token}")
        }
      }
    })
  }
}
