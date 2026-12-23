terraform {
  required_version = ">= 1.7"

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 3.5"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }
}

resource "random_password" "reader" {
  length  = 32
  special = false
}

# The postgres chart sets the read-only postgres_reader role's password from this Secret.
resource "kubernetes_secret_v1" "reader" {
  metadata {
    name      = "postgres-reader"
    namespace = var.namespace
    # CloudNativePG applies a changed password at once only with this label.
    labels = {
      "cnpg.io/reload" = "true"
    }
  }

  type = "kubernetes.io/basic-auth"

  data = {
    username = "postgres_reader"
    password = random_password.reader.result
  }
}
