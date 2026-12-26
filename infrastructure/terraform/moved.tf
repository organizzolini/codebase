# Without these, a plan destroys the live namespaces with everything in them and generates new
# database passwords: each project's database moved into its database project.

moved {
  from = module.database["caelundas"]
  to   = module.caelundas_database.module.database
}

moved {
  from = module.database["enumerrans"]
  to   = module.enumerrans_database.module.database
}

moved {
  from = module.database["meanderaw"]
  to   = module.meanderaw_database.module.database
}

# Each public host's record moved out of the cloudflare module into its project's public address.

moved {
  from = module.cloudflare.cloudflare_dns_record.organizzolini_caelundas
  to   = module.caelundas_address.module.public_address.cloudflare_dns_record.public_address
}

moved {
  from = module.cloudflare.cloudflare_dns_record.organizzolini_enumerrans
  to   = module.enumerrans_address.module.public_address.cloudflare_dns_record.public_address
}

# affirmancy-cli's key was named after the documentation refresh it was shared with. Without
# these, a plan destroys that key and creates one with another value.

moved {
  from = module.openrouter.openrouter_guardrail.refresh_documentation
  to   = module.openrouter.openrouter_guardrail.affirmancy
}

moved {
  from = module.openrouter.openrouter_api_key.refresh_documentation
  to   = module.openrouter.openrouter_api_key.affirmancy
}

moved {
  from = module.openrouter.openrouter_guardrail_key_assignment.refresh_documentation
  to   = module.openrouter.openrouter_guardrail_key_assignment.affirmancy
}
