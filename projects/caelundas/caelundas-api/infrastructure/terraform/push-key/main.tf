terraform {
  required_version = ">= 1.7"

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 3.5"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.1"
    }
  }
}

# The key pair push services know the API by (VAPID), which takes this curve alone. Every
# browser subscribes with its public half, so a new key silences them all until they turn
# notifications on again.
resource "tls_private_key" "push" {
  algorithm   = "ECDSA"
  ecdsa_curve = "P256"
}

resource "kubernetes_secret_v1" "push" {
  metadata {
    name      = "caelundas-push"
    namespace = var.namespace
  }

  data = {
    private-key = tls_private_key.push.private_key_pem_pkcs8
  }
}
