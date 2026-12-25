terraform {
  required_version = ">= 1.7"
}

module "database" {
  source = "../../../../../../infrastructure/terraform/modules/database"

  project            = "enumerrans"
  platform_namespace = var.platform_namespace
  registry_username  = var.registry_username
  registry_token     = var.registry_token
}
