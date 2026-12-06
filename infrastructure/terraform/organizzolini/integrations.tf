# External SaaS integrations owned by the platform root, grouped under
# `modules/` so the root stays flat and readable. Imports and `moved` blocks
# live here in the root as Terraform requires, preserving existing state
# addresses without recreating any live resource.

# ☁️ Cloudflare

import {
  to = module.cloudflare.cloudflare_zone.organizzolini_net
  id = var.cloudflare_zone_id
}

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

module "cloudflare" {
  source = "./modules/cloudflare"

  account_id = var.cloudflare_account_id
  zone_id    = var.cloudflare_zone_id
  hostname   = var.hostname
}

# 🤖 OpenRouter

import {
  to = module.openrouter.openrouter_workspace.codebase
  id = var.workspace_id
}

import {
  to = module.openrouter.openrouter_api_key.refresh_documentation
  id = module.openrouter.refresh_documentation_key_hash
}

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

module "openrouter" {
  source = "./modules/openrouter"

  management_key                  = var.openrouter_management_key
  workspace_id                    = var.workspace_id
  refresh_documentation_key_name  = var.refresh_documentation_key_name
  refresh_documentation_key_hash  = var.refresh_documentation_key_hash
  models                          = var.models
  guardrail_allowed_models        = var.guardrail_allowed_models
  refresh_documentation_limit_usd = var.refresh_documentation_limit_usd
  preset_slug                     = var.preset_slug
}

# 🐙 GitHub

import {
  to = module.github.github_repository.codebase
  id = var.repository
}

import {
  to = module.github.github_repository_dependabot_security_updates.codebase
  id = var.repository
}

import {
  to = module.github.github_repository_vulnerability_alerts.codebase
  id = var.repository
}

import {
  to = module.github.github_repository_ruleset.main
  id = "${var.repository}:12030459"
}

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

module "github" {
  source = "./modules/github"

  owner                                 = var.owner
  repository                            = var.repository
  github_token                          = var.github_token
  openwiki_model_id                     = module.openrouter.preset_model_id
  nx_cache_bucket                       = linode_object_storage_bucket.nx_cache.label
  nx_cache_endpoint                     = "https://${linode_object_storage_bucket.nx_cache.s3_endpoint}"
  nx_cache_read_only_access_key_id      = linode_object_storage_key.nx_cache_read_only.access_key
  nx_cache_read_only_secret_access_key  = linode_object_storage_key.nx_cache_read_only.secret_key
  nx_cache_read_write_access_key_id     = linode_object_storage_key.nx_cache_read_write.access_key
  nx_cache_read_write_secret_access_key = linode_object_storage_key.nx_cache_read_write.secret_key
  kubeconfig                            = local.kubeconfig
}
