# Platform-level Kubernetes resources in the `organizzolini` namespace: the
# namespace itself (Argo CD applications do not set CreateNamespace for it) and
# the Secrets that the shared Postgres cluster and Cloudflare Tunnel connector
# read. Ordered after `module.linode.cluster_ready_id` so none reaches an API
# that is still starting.
resource "kubernetes_namespace_v1" "organizzolini" {
  metadata {
    name = "organizzolini"
  }

  depends_on = [module.linode.cluster_ready_id]
}

module "postgres_backups_secret" {
  source = "../../projects/common/persistence/infrastructure/terraform/postgres-backups-secret"

  namespace  = kubernetes_namespace_v1.organizzolini.metadata[0].name
  access_key = module.linode.postgres_backups_access_key
  secret_key = module.linode.postgres_backups_secret_key
}

resource "kubernetes_secret_v1" "cloudflared_token" {
  metadata {
    name      = "cloudflared-token"
    namespace = kubernetes_namespace_v1.organizzolini.metadata[0].name
  }

  data = {
    token = module.cloudflare.tunnel_token
  }
}
