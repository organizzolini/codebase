# Without these, a plan destroys the live namespaces with everything in them and generates new
# database passwords: caelundas's database moved into caelundas-db, and the others each had their
# own copy of the database module.

moved {
  from = module.database["caelundas"]
  to   = module.caelundas_database.module.database
}

moved {
  from = module.enumerrans_database.kubernetes_namespace_v1.enumerrans
  to   = module.database["enumerrans"].kubernetes_namespace_v1.application
}

moved {
  from = module.enumerrans_database.kubernetes_secret_v1.image_pull
  to   = module.database["enumerrans"].module.image_pull_secret.kubernetes_secret_v1.image_pull
}

moved {
  from = module.enumerrans_database.kubernetes_default_service_account_v1.default
  to   = module.database["enumerrans"].kubernetes_default_service_account_v1.default
}

moved {
  from = module.enumerrans_database.random_password.enumerrans_postgres
  to   = module.database["enumerrans"].random_password.postgres
}

moved {
  from = module.enumerrans_database.kubernetes_secret_v1.platform
  to   = module.database["enumerrans"].kubernetes_secret_v1.platform
}

moved {
  from = module.enumerrans_database.kubernetes_secret_v1.enumerrans
  to   = module.database["enumerrans"].kubernetes_secret_v1.application
}

# Each public host's record moved out of the cloudflare module into its project's public address.

moved {
  from = module.cloudflare.cloudflare_dns_record.organizzolini_caelundas
  to   = module.caelundas_address.module.public_address.cloudflare_dns_record.public_address
}

moved {
  from = module.cloudflare.cloudflare_dns_record.organizzolini_enumerrans
  to   = module.enumerrans_address.cloudflare_dns_record.public_address
}
