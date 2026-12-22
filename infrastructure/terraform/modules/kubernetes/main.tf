terraform {
  required_version = ">= 1.7"

  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 3.5"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 3.3"
    }
  }
}

# Platform-level Kubernetes resources in the `organizzolini` namespace: the
# namespace itself (Argo CD applications do not set CreateNamespace for it) and
# the Secrets that the shared Postgres cluster, its private image pull, and the
# Cloudflare Tunnel connector read.
resource "kubernetes_namespace_v1" "organizzolini" {
  metadata {
    name = "organizzolini"
  }
}

module "postgres_backups_secret" {
  source = "../../../../projects/common/persistence/infrastructure/terraform/postgres-backups-secret"

  namespace  = kubernetes_namespace_v1.organizzolini.metadata[0].name
  access_key = var.postgres_backups_access_key
  secret_key = var.postgres_backups_secret_key
}

# This Secret exists because the shared Postgres cluster pulls the private pg_roaringbitmap
# extension image (`ghcr.io/organizzolini/roaringbitmap`), and the Cluster names it in
# imagePullSecrets. Only the Cluster references it: the namespace's default service account
# does not carry it.
resource "kubernetes_secret_v1" "image_pull" {
  metadata {
    name      = "ghcr-pull"
    namespace = kubernetes_namespace_v1.organizzolini.metadata[0].name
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

resource "kubernetes_secret_v1" "cloudflared_token" {
  metadata {
    name      = "cloudflared-token"
    namespace = kubernetes_namespace_v1.organizzolini.metadata[0].name
  }

  data = {
    token = var.tunnel_token
  }
}

# Argo CD core: no API server or UI, only the controller, repo server and Redis.
resource "helm_release" "argocd" {
  name             = "argocd"
  repository       = "https://argoproj.github.io/argo-helm"
  chart            = "argo-cd"
  version          = "10.17.2"
  namespace        = "argocd"
  create_namespace = true
  timeout          = 600

  values = [file("${path.module}/argocd-values.yaml")]
}

# A chart rather than kubernetes_manifest, which cannot plan before the Application CRD exists.
resource "helm_release" "root_application" {
  name       = "root-application"
  repository = "https://argoproj.github.io/argo-helm"
  chart      = "argocd-apps"
  version    = "2.0.7"
  namespace  = "argocd"
  timeout    = 600

  values = [yamlencode({
    # Argo CD's API server creates the `default` project, and core mode runs no server, so
    # nothing else would: an Application in a missing project never syncs.
    projects = {
      default = {
        namespace                = "argocd"
        description              = "The default project, with the permissive spec Argo CD gives it."
        sourceRepos              = ["*"]
        destinations             = [{ namespace = "*", server = "*" }]
        clusterResourceWhitelist = [{ group = "*", kind = "*" }]
      }
    }
    applications = {
      root = {
        namespace = "argocd"
        project   = "default"
        source = {
          repoURL        = "https://github.com/organizzolini/codebase.git"
          path           = "infrastructure/helm/argocd"
          targetRevision = "main"
          helm = {
            valueFiles = ["values/base.yaml"]
          }
        }
        destination = {
          server    = "https://kubernetes.default.svc"
          namespace = "argocd"
        }
        syncPolicy = {
          automated = {
            prune    = true
            selfHeal = true
          }
        }
      }
    }
  })]

  depends_on = [helm_release.argocd]
}
