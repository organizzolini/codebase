# Platform secrets: what the shared Postgres cluster and the tunnel connector need.
module "postgres_backups_secret" {
  source = "../../../projects/common/persistence/infrastructure/terraform/postgres-backups-secret"

  namespace  = kubernetes_namespace_v1.organizzolini.metadata[0].name
  access_key = module.postgres_backups.access_key
  secret_key = module.postgres_backups.secret_key
}

resource "kubernetes_secret_v1" "cloudflared_token" {
  metadata {
    name      = "cloudflared-token"
    namespace = kubernetes_namespace_v1.organizzolini.metadata[0].name
  }

  data = {
    token = data.cloudflare_zero_trust_tunnel_cloudflared_token.organizzolini.token
  }
}
