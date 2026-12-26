mock_provider "linode" {}

mock_provider "cloudflare" {}

mock_provider "kubernetes" {}

mock_provider "helm" {}

mock_provider "github" {}

mock_provider "openrouter" {}

# The Kubernetes and Helm providers are configured from the cluster's kubeconfig, so the
# mocked cluster carries a valid one: base64 of a minimal YAML kubeconfig.
override_resource {
  target          = module.linode.linode_lke_cluster.organizzolini
  override_during = plan
  values = {
    kubeconfig = "Y2x1c3RlcnM6CiAgLSBjbHVzdGVyOgogICAgICBzZXJ2ZXI6IGh0dHBzOi8vY2x1c3Rlci5leGFtcGxlLmNvbQogICAgICBjZXJ0aWZpY2F0ZS1hdXRob3JpdHktZGF0YTogYlc5amF5MWpZUT09CnVzZXJzOgogIC0gdXNlcjoKICAgICAgdG9rZW46IG1vY2stdG9rZW4K"
  }
}

# The readiness wait is a provisioner, which plans never run.
override_resource {
  target = module.linode.terraform_data.cluster_ready
}

# The cluster fills the reader's token in after the Secret is created, so a fixed one tells it apart from the administrator's.
override_resource {
  target          = module.cluster_reader.kubernetes_secret_v1.token
  override_during = plan
  values = {
    data = { token = "mock-reader-token" }
  }
}

# A plan never runs provisioners, and an overridden ID keeps the record's content known in a plan.
override_resource {
  target          = module.cloudflare.cloudflare_zero_trust_tunnel_cloudflared.organizzolini
  override_during = plan
  values = {
    id = "0123456789abcdef0123456789abcdef"
  }
}

# The zone is imported, and a mock provider cannot import.
override_resource {
  target = module.cloudflare.cloudflare_zone.organizzolini_net
}

# The root imports these resources, and a mock provider cannot import. Overriding them lets
# the plan read them as if they already existed.
override_resource {
  target = module.linode.linode_object_storage_key.nx_cache_local_read_only
}

override_resource {
  target = module.github.github_repository.codebase
}

override_resource {
  target = module.github.github_repository_dependabot_security_updates.codebase
}

override_resource {
  target = module.github.github_repository_vulnerability_alerts.codebase
}

override_resource {
  target = module.github.github_repository_ruleset.main
}

override_resource {
  target = module.openrouter.openrouter_workspace.codebase
}

override_resource {
  target = module.openrouter.openrouter_api_key.refresh_documentation
}

variables {
  linode_token              = "mock-token"
  cloudflare_api_token      = "mock-token"
  cloudflare_account_id     = "0123456789abcdef0123456789abcdef"
  cloudflare_zone_id        = "fedcba9876543210fedcba9876543210"
  github_token              = "mock-token"
  openrouter_management_key = "mock-key"
  ghcr_pull_token           = "mock-token"
  # A mock provider cannot list the workspace's keys to find the one to import.
  refresh_documentation_key_hash = "mock-hash"
}

run "the_cloudflare_module_serves_the_zone" {
  command = plan

  assert {
    condition     = module.cloudflare.zone_name == "organizzolini.net"
    error_message = "The cloudflare module must manage organizzolini.net."
  }
}

run "the_tunnel_routes_each_public_host_in_order_and_answers_404_last" {
  command = plan

  assert {
    condition = jsonencode([for rule in module.cloudflare.ingress_rules : [rule.hostname, rule.path, rule.service]]) == jsonencode([
      ["caelundas.organizzolini.net", "^/graphql", "http://caelundas-api.caelundas.svc.cluster.local:80"],
      ["caelundas.organizzolini.net", null, "http://caelundas-web.caelundas.svc.cluster.local:80"],
      ["enumerrans.organizzolini.net", "^/graphql", "http://enumerrans-api.enumerrans.svc.cluster.local:80"],
      ["enumerrans.organizzolini.net", null, "http://enumerrans-web.enumerrans.svc.cluster.local:80"],
      ["lexico.organizzolini.net", "^/graphql", "http://lexico-api.lexico.svc.cluster.local:80"],
      ["lexico.organizzolini.net", null, "http://lexico-web.lexico.svc.cluster.local:80"],
      ["meanderaw.organizzolini.net", "^/graphql", "http://meanderaw-api.meanderaw.svc.cluster.local:80"],
      ["meanderaw.organizzolini.net", null, "http://meanderaw-web.meanderaw.svc.cluster.local:80"],
      [null, null, "http_status:404"],
    ])
    error_message = "Each public host must send /graphql to its API and everything else to its web, caelundas, enumerrans, lexico, then meanderaw, with the 404 rule last."
  }
}

run "each_public_host_is_a_proxied_cname_to_the_tunnel" {
  command = plan

  assert {
    condition = jsonencode([module.caelundas_address.record, module.enumerrans_address.record, module.lexico_address.record, module.meanderaw_address.record]) == jsonencode([
      { name = "caelundas.organizzolini.net", zone_id = "fedcba9876543210fedcba9876543210", type = "CNAME", content = "0123456789abcdef0123456789abcdef.cfargotunnel.com", proxied = true },
      { name = "enumerrans.organizzolini.net", zone_id = "fedcba9876543210fedcba9876543210", type = "CNAME", content = "0123456789abcdef0123456789abcdef.cfargotunnel.com", proxied = true },
      { name = "lexico.organizzolini.net", zone_id = "fedcba9876543210fedcba9876543210", type = "CNAME", content = "0123456789abcdef0123456789abcdef.cfargotunnel.com", proxied = true },
      { name = "meanderaw.organizzolini.net", zone_id = "fedcba9876543210fedcba9876543210", type = "CNAME", content = "0123456789abcdef0123456789abcdef.cfargotunnel.com", proxied = true },
    ])
    error_message = "Each public host must be a proxied CNAME in the zone to the tunnel's cfargotunnel.com name."
  }
}

run "the_kubernetes_and_database_modules_wire_the_namespaces_and_secrets" {
  command = plan

  assert {
    condition     = module.kubernetes.platform_namespace == "organizzolini" && module.kubernetes.backups_secret_name == "postgres-backups"
    error_message = "The kubernetes module must create the organizzolini namespace and postgres-backups Secret."
  }

  assert {
    condition     = { caelundas = [module.caelundas_database.namespace, module.caelundas_database.role], enumerrans = [module.enumerrans_database.namespace, module.enumerrans_database.role], meanderaw = [module.meanderaw_database.namespace, module.meanderaw_database.role], lexico = [module.lexico_database.namespace, module.lexico_database.role] } == { caelundas = ["caelundas", "caelundas_username"], enumerrans = ["enumerrans", "enumerrans_username"], meanderaw = ["meanderaw", "meanderaw_username"], lexico = ["lexico", "lexico_username"] }
    error_message = "The database module must create the caelundas, enumerrans, meanderaw and lexico namespaces and serve each project's role."
  }
}

run "publishes_the_cluster_kubeconfig_as_KUBECONFIG_and_as_the_output" {
  command = plan

  assert {
    condition     = module.github.kubeconfig_secret_name == "KUBECONFIG" && yamldecode(module.github.kubeconfig_secret_value).clusters[0].cluster.server == "https://cluster.example.com"
    error_message = "The KUBECONFIG Actions secret must hold the cluster's decoded kubeconfig."
  }

  assert {
    condition     = output.kubeconfig == module.github.kubeconfig_secret_value
    error_message = "The kubeconfig output must be the same decoded kubeconfig."
  }
}

run "publishes_a_read_only_kubeconfig_for_the_cluster_reader" {
  command = plan

  assert {
    condition     = issensitive(output.cluster_reader_kubeconfig)
    error_message = "The reader's kubeconfig holds a token, so it must be sensitive."
  }

  assert {
    condition     = nonsensitive(yamldecode(output.cluster_reader_kubeconfig).users[0].user.token == "mock-reader-token" && !strcontains(output.cluster_reader_kubeconfig, "mock-token"))
    error_message = "The reader's kubeconfig must hold its own token and not the administrator's."
  }

  assert {
    condition     = nonsensitive(yamldecode(output.cluster_reader_kubeconfig).clusters[0].cluster.server == "https://cluster.example.com" && yamldecode(output.cluster_reader_kubeconfig).clusters[0].cluster["certificate-authority-data"] == yamldecode(output.kubeconfig).clusters[0].cluster["certificate-authority-data"])
    error_message = "The reader's kubeconfig must name the same cluster as the administrator's."
  }

  assert {
    condition     = toset(module.cluster_reader.readable_secret_names) == toset(["caelundas-postgres-reader", "enumerrans-postgres-reader", "meanderaw-postgres-reader", "lexico-postgres-reader"])
    error_message = "The only Secrets the account may read are each project's read-only login."
  }

  assert {
    condition     = toset(module.cluster_reader.port_forward_namespaces) == toset(["organizzolini", "caelundas", "enumerrans", "meanderaw", "lexico"])
    error_message = "Port forwarding must be granted in the platform and application namespaces only."
  }
}

run "the_linode_module_wires_state_backups_and_nx_cache_to_outputs_and_github" {
  command = plan

  assert {
    condition     = output.terraform_state_bucket == "organizzolini-terraform-state"
    error_message = "The state bucket output must be organizzolini-terraform-state."
  }

  assert {
    condition     = module.linode.postgres_backups_bucket == "organizzolini-postgres-backups"
    error_message = "The backups module must carry the postgres_backups_bucket_label default."
  }

  assert {
    condition     = module.github.nx_cache_bucket_variable == "organizzolini-nx-cache"
    error_message = "NX_CACHE_BUCKET must come from the Linode module's Nx cache bucket."
  }
}

run "the_documentation_workflow_calls_the_preset" {
  command = plan

  assert {
    condition     = module.github.openwiki_model_id_variable == "@preset/refresh-documentation"
    error_message = "OPENWIKI_MODEL_ID must be the refresh-documentation preset."
  }
}

run "the_sempientor_workflow_calls_its_preset_and_embedding_model" {
  command = plan

  assert {
    condition     = module.github.sempientor_model_id_variable == "@preset/sempientor"
    error_message = "SEMPIENTOR_MODEL_ID must be the sempientor preset."
  }

  assert {
    condition     = module.github.sempientor_openrouter_api_key_secret_name == "SEMPIENTOR_OPENROUTER_API_KEY"
    error_message = "The sempientor key must be published as the SEMPIENTOR_OPENROUTER_API_KEY secret."
  }
}
