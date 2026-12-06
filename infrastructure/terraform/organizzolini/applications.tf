# Application workloads instantiated by the root. Each deployed application
# domain calls the shared `namespace` module and any database module its
# project owns, ordered after the cluster API is ready. Future domains
# (Lexico, Meanderaw, ...) join this file rather than adding a root .tf file
# per application.
moved {
  from = module.caelundas_namespace.kubernetes_namespace_v1.caelundas
  to   = module.caelundas_namespace.kubernetes_namespace_v1.application
}

module "caelundas_namespace" {
  source = "./modules/namespace"

  name              = "caelundas"
  registry_username = var.ghcr_pull_username
  registry_token    = var.ghcr_pull_token

  depends_on = [terraform_data.cluster_ready]
}

module "caelundas_database" {
  source = "../../../projects/caelundas/caelundas-db/infrastructure/terraform/database"

  namespace          = module.caelundas_namespace.name
  platform_namespace = kubernetes_namespace_v1.organizzolini.metadata[0].name
}
