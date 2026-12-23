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
  role        = "${var.project}_username"
  secret_name = "${var.project}-postgres"
}

# The namespace every workload of the project runs in: its api, web, and cli, and the
# database Secret they read. The Argo CD applications do not set CreateNamespace,
# so Terraform creates it.
resource "kubernetes_namespace_v1" "application" {
  metadata {
    name = var.project
  }
}

# The images are private, so the default service account hands every pod the credential: the
# api, web, and cli Job all pull with it, and none of their charts needs to name it.
module "image_pull_secret" {
  source = "../image-pull-secret"

  namespace         = kubernetes_namespace_v1.application.metadata[0].name
  registry_username = var.registry_username
  registry_token    = var.registry_token
}

resource "kubernetes_default_service_account_v1" "default" {
  metadata {
    namespace = kubernetes_namespace_v1.application.metadata[0].name
  }

  image_pull_secret {
    name = module.image_pull_secret.name
  }
}

resource "random_password" "postgres" {
  length  = 32
  special = false
}

# The cluster reads the role's password from the platform namespace; the apps read the same one from their own.
resource "kubernetes_secret_v1" "platform" {
  metadata {
    name      = local.secret_name
    namespace = var.platform_namespace
  }

  type = "kubernetes.io/basic-auth"

  data = {
    username = local.role
    password = random_password.postgres.result
  }
}

resource "kubernetes_secret_v1" "application" {
  metadata {
    name      = local.secret_name
    namespace = kubernetes_namespace_v1.application.metadata[0].name
  }

  type = "kubernetes.io/basic-auth"

  data = {
    username = local.role
    password = random_password.postgres.result
  }
}
