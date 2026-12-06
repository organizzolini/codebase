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

locals {
  role = "caelundas_username"
}

# The namespace every Caelundas workload runs in: the api, web, and cli, and the
# database Secret they read. The Argo CD applications do not set CreateNamespace,
# so Terraform creates it.
resource "kubernetes_namespace_v1" "caelundas" {
  metadata {
    name = "caelundas"
  }
}

# The images are private, so the namespace holds a read-only registry credential and hands it
# to every pod through the default service account: the api, web, and the cli Job all pull
# with it, and none of their charts needs to name it.
resource "kubernetes_secret_v1" "image_pull" {
  metadata {
    name      = "ghcr-pull"
    namespace = kubernetes_namespace_v1.caelundas.metadata[0].name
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

resource "kubernetes_default_service_account_v1" "default" {
  metadata {
    namespace = kubernetes_namespace_v1.caelundas.metadata[0].name
  }

  image_pull_secret {
    name = kubernetes_secret_v1.image_pull.metadata[0].name
  }
}

resource "random_password" "caelundas_postgres" {
  length  = 32
  special = false
}

# The cluster reads the role's password from the platform namespace; the apps read the same one from caelundas.
resource "kubernetes_secret_v1" "platform" {
  metadata {
    name      = "caelundas-postgres"
    namespace = var.platform_namespace
  }

  type = "kubernetes.io/basic-auth"

  data = {
    username = local.role
    password = random_password.caelundas_postgres.result
  }
}

resource "kubernetes_secret_v1" "caelundas" {
  metadata {
    name      = "caelundas-postgres"
    namespace = kubernetes_namespace_v1.caelundas.metadata[0].name
  }

  type = "kubernetes.io/basic-auth"

  data = {
    username = local.role
    password = random_password.caelundas_postgres.result
  }
}
