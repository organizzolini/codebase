# Argo CD core: no API server or UI, only the controller, repo server and Redis.
resource "helm_release" "argocd" {
  name             = "argocd"
  repository       = "https://argoproj.github.io/argo-helm"
  chart            = "argo-cd"
  version          = "10.17.2"
  namespace        = "argocd"
  create_namespace = true
  timeout          = 600

  values = [file("${path.module}/values/argocd.yaml")]

  depends_on = [module.linode.cluster_ready_id]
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
