terraform {
  required_version = ">= 1.7"

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 3.5"
    }
  }
}

# The account that agents reach the cluster with, which reads only. The cluster-jobs
# chart adds the one write it has, starting Jobs. No rule here may name
# pods/exec, pods/* or a core wildcard: Kubernetes can authorize an exec as a get.
locals {
  name = "cluster-reader"

  # The one subject every binding grants to.
  subject = {
    kind      = "ServiceAccount"
    name      = kubernetes_service_account_v1.reader.metadata[0].name
    namespace = var.namespace
  }
}

resource "kubernetes_service_account_v1" "reader" {
  metadata {
    name      = local.name
    namespace = var.namespace
  }

  # No pod runs as this account.
  automount_service_account_token = false
}

# Kubernetes fills a Secret of this type with a token that lasts as long as the Secret does.
resource "kubernetes_secret_v1" "token" {
  metadata {
    name      = "${local.name}-token"
    namespace = var.namespace

    annotations = {
      "kubernetes.io/service-account.name" = kubernetes_service_account_v1.reader.metadata[0].name
    }
  }

  type = "kubernetes.io/service-account-token"
}

# The built-in role: namespaced resources and pod logs, and no Secrets.
resource "kubernetes_cluster_role_binding_v1" "view" {
  metadata {
    name = "${local.name}-view"
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "ClusterRole"
    name      = "view"
  }

  subject {
    kind      = local.subject.kind
    name      = local.subject.name
    namespace = local.subject.namespace
  }
}

# What view leaves out: cluster-scoped resources and the operators' custom resources.
resource "kubernetes_cluster_role_v1" "reader" {
  metadata {
    name = local.name
  }

  rule {
    api_groups = [""]
    resources  = ["nodes", "persistentvolumes"]
    verbs      = ["get", "list", "watch"]
  }

  rule {
    api_groups = ["storage.k8s.io"]
    resources  = ["storageclasses"]
    verbs      = ["get", "list", "watch"]
  }

  rule {
    api_groups = ["scheduling.k8s.io"]
    resources  = ["priorityclasses"]
    verbs      = ["get", "list", "watch"]
  }

  rule {
    api_groups = ["apiextensions.k8s.io"]
    resources  = ["customresourcedefinitions"]
    verbs      = ["get", "list", "watch"]
  }

  rule {
    api_groups = ["postgresql.cnpg.io", "barmancloud.cnpg.io", "argoproj.io", "metrics.k8s.io"]
    resources  = ["*"]
    verbs      = ["get", "list", "watch"]
  }
}

resource "kubernetes_cluster_role_binding_v1" "reader" {
  metadata {
    name = local.name
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "ClusterRole"
    name      = kubernetes_cluster_role_v1.reader.metadata[0].name
  }

  subject {
    kind      = local.subject.kind
    name      = local.subject.name
    namespace = local.subject.namespace
  }
}

resource "kubernetes_role_v1" "port_forward" {
  for_each = var.port_forward_namespaces

  metadata {
    name      = "${local.name}-port-forward"
    namespace = each.value
  }

  # A SPDY port-forward is a create, and a WebSocket one a get.
  rule {
    api_groups = [""]
    resources  = ["pods/portforward"]
    verbs      = ["get", "create"]
  }
}

resource "kubernetes_role_binding_v1" "port_forward" {
  for_each = kubernetes_role_v1.port_forward

  metadata {
    name      = each.value.metadata[0].name
    namespace = each.value.metadata[0].namespace
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "Role"
    name      = each.value.metadata[0].name
  }

  subject {
    kind      = local.subject.kind
    name      = local.subject.name
    namespace = local.subject.namespace
  }
}

resource "kubernetes_role_v1" "postgres" {
  metadata {
    name      = "${local.name}-postgres"
    namespace = var.namespace
  }

  rule {
    api_groups     = [""]
    resources      = ["secrets"]
    resource_names = var.postgres_reader_secret_names
    verbs          = ["get"]
  }
}

resource "kubernetes_role_binding_v1" "postgres" {
  metadata {
    name      = kubernetes_role_v1.postgres.metadata[0].name
    namespace = var.namespace
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "Role"
    name      = kubernetes_role_v1.postgres.metadata[0].name
  }

  subject {
    kind      = local.subject.kind
    name      = local.subject.name
    namespace = local.subject.namespace
  }
}
