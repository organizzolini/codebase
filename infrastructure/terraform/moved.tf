# One-time state migrations into child modules; retired in the stacked follow-up
# pull request once Continuous Deployment applies this commit on `main`.

# 🟢 Linode

moved {
  from = linode_lke_cluster.organizzolini
  to   = module.linode.linode_lke_cluster.organizzolini
}

moved {
  from = terraform_data.cluster_ready
  to   = module.linode.terraform_data.cluster_ready
}

moved {
  from = linode_object_storage_bucket.state
  to   = module.linode.linode_object_storage_bucket.state
}

moved {
  from = linode_object_storage_key.state
  to   = module.linode.linode_object_storage_key.state
}

moved {
  from = linode_object_storage_bucket.terraform_state
  to   = module.linode.linode_object_storage_bucket.terraform_state
}

moved {
  from = linode_object_storage_key.terraform_state
  to   = module.linode.linode_object_storage_key.terraform_state
}

moved {
  from = linode_object_storage_key.nx_cache_provisioner
  to   = module.linode.linode_object_storage_key.nx_cache_provisioner
}

moved {
  from = linode_object_storage_bucket.nx_cache
  to   = module.linode.linode_object_storage_bucket.nx_cache
}

moved {
  from = linode_object_storage_key.nx_cache_read_only
  to   = module.linode.linode_object_storage_key.nx_cache_read_only
}

moved {
  from = linode_object_storage_key.nx_cache_local_read_only
  to   = module.linode.linode_object_storage_key.nx_cache_local_read_only
}

moved {
  from = linode_object_storage_key.nx_cache_read_write
  to   = module.linode.linode_object_storage_key.nx_cache_read_write
}

moved {
  from = module.postgres_backups
  to   = module.linode.module.postgres_backups
}

# ☁️ Cloudflare

moved {
  from = cloudflare_zone.organizzolini_net
  to   = module.cloudflare.cloudflare_zone.organizzolini_net
}

moved {
  from = random_bytes.tunnel_secret
  to   = module.cloudflare.random_bytes.tunnel_secret
}

moved {
  from = cloudflare_zero_trust_tunnel_cloudflared.organizzolini
  to   = module.cloudflare.cloudflare_zero_trust_tunnel_cloudflared.organizzolini
}

moved {
  from = cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini
  to   = module.cloudflare.cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini
}

moved {
  from = cloudflare_dns_record.organizzolini_caelundas
  to   = module.cloudflare.cloudflare_dns_record.organizzolini_caelundas
}

# 🤖 OpenRouter

moved {
  from = openrouter_workspace.codebase
  to   = module.openrouter.openrouter_workspace.codebase
}

moved {
  from = openrouter_guardrail.refresh_documentation
  to   = module.openrouter.openrouter_guardrail.refresh_documentation
}

moved {
  from = openrouter_api_key.refresh_documentation
  to   = module.openrouter.openrouter_api_key.refresh_documentation
}

moved {
  from = openrouter_guardrail_key_assignment.refresh_documentation
  to   = module.openrouter.openrouter_guardrail_key_assignment.refresh_documentation
}

moved {
  from = terraform_data.refresh_documentation_preset
  to   = module.openrouter.terraform_data.refresh_documentation_preset
}

# 🐙 GitHub

moved {
  from = github_actions_variable.openwiki_model_id
  to   = module.github.github_actions_variable.openwiki_model_id
}

moved {
  from = github_actions_variable.nx_cache_bucket
  to   = module.github.github_actions_variable.nx_cache_bucket
}

moved {
  from = github_actions_variable.nx_cache_endpoint
  to   = module.github.github_actions_variable.nx_cache_endpoint
}

moved {
  from = github_actions_variable.nx_cache_region
  to   = module.github.github_actions_variable.nx_cache_region
}

moved {
  from = github_actions_secret.nx_cache_read_only_access_key_id
  to   = module.github.github_actions_secret.nx_cache_read_only_access_key_id
}

moved {
  from = github_actions_secret.nx_cache_read_only_secret_access_key
  to   = module.github.github_actions_secret.nx_cache_read_only_secret_access_key
}

moved {
  from = github_actions_secret.nx_cache_read_write_access_key_id
  to   = module.github.github_actions_secret.nx_cache_read_write_access_key_id
}

moved {
  from = github_actions_secret.nx_cache_read_write_secret_access_key
  to   = module.github.github_actions_secret.nx_cache_read_write_secret_access_key
}

moved {
  from = github_repository.codebase
  to   = module.github.github_repository.codebase
}

moved {
  from = github_repository_dependabot_security_updates.codebase
  to   = module.github.github_repository_dependabot_security_updates.codebase
}

moved {
  from = github_repository_vulnerability_alerts.codebase
  to   = module.github.github_repository_vulnerability_alerts.codebase
}

moved {
  from = github_repository_ruleset.main
  to   = module.github.github_repository_ruleset.main
}

moved {
  from = terraform_data.main_ruleset_unsupported_rules
  to   = module.github.terraform_data.main_ruleset_unsupported_rules
}

moved {
  from = github_actions_secret.kubeconfig
  to   = module.github.github_actions_secret.kubeconfig
}

# ☸️ Kubernetes Platform

moved {
  from = kubernetes_namespace_v1.organizzolini
  to   = module.kubernetes.kubernetes_namespace_v1.organizzolini
}

moved {
  from = module.postgres_backups_secret
  to   = module.kubernetes.module.postgres_backups_secret
}

moved {
  from = kubernetes_secret_v1.cloudflared_token
  to   = module.kubernetes.kubernetes_secret_v1.cloudflared_token
}

moved {
  from = helm_release.argocd
  to   = module.kubernetes.helm_release.argocd
}

moved {
  from = helm_release.root_application
  to   = module.kubernetes.helm_release.root_application
}

# 🚀 Caelundas

moved {
  from = module.caelundas_namespace.kubernetes_namespace_v1.caelundas
  to   = module.caelundas_database.kubernetes_namespace_v1.caelundas
}

moved {
  from = module.caelundas_namespace.kubernetes_secret_v1.image_pull
  to   = module.caelundas_database.kubernetes_secret_v1.image_pull
}

moved {
  from = module.caelundas_namespace.kubernetes_default_service_account_v1.default
  to   = module.caelundas_database.kubernetes_default_service_account_v1.default
}
