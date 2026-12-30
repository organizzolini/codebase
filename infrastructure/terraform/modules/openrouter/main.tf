terraform {
  required_version = ">= 1.7"

  required_providers {
    openrouter = {
      source  = "OpenRouterTeam/openrouter"
      version = "~> 0.3"
    }
  }
}

# The existing workspace, read for its current name and slug so that importing
# it plans no change.
data "openrouter_workspace" "codebase" {
  id = var.workspace_id
}

resource "openrouter_workspace" "codebase" {
  name = data.openrouter_workspace.codebase.name
  slug = data.openrouter_workspace.codebase.slug
}

# affirmancy-cli calls models by name, so this is what holds its key to these
# models and to the monthly cap. It keeps its first name on OpenRouter, because
# renaming it re-creates the key assignment and leaves the key uncapped meanwhile.
resource "openrouter_guardrail" "affirmancy" {
  name           = "refresh-documentation"
  workspace_id   = openrouter_workspace.codebase.id
  allowed_models = concat(var.affirmancy_guardrail_allowed_models, var.affirmancy_guardrail_non_free_models)
  limit_usd      = var.affirmancy_limit_usd
  reset_interval = "monthly"
}

# Sempientor gets its own guardrail, key, and preset, so its daily free-request
# count is separate from affirmancy's. Its embedding model is
# allowed beside its generation models; the preset itself only routes text.
# OpenRouter stores dated slugs alone, so an undated one here would update this
# on every apply, and each update leaves the key uncapped until it is re-assigned.
resource "openrouter_guardrail" "sempientor" {
  name           = "sempientor"
  workspace_id   = openrouter_workspace.codebase.id
  allowed_models = var.sempientor_guardrail_allowed_models
  limit_usd      = var.sempientor_limit_usd
  reset_interval = "monthly"
}

# The key affirmancy-cli already uses, imported by hash rather than created, so its value
# stays as it is. `limit` and `limit_reset` are left out on purpose: an undeclared setting
# keeps the value the key already has.
data "openrouter_api_keys" "workspace" {
  workspace_id = var.workspace_id
}

locals {
  # A pinned hash skips the lookup, which a plan under a mock provider cannot make.
  affirmancy_key_hash = var.affirmancy_key_hash != null ? var.affirmancy_key_hash : one([
    for key in data.openrouter_api_keys.workspace.data : key
    if key.name == var.affirmancy_key_name
  ]).hash
}

resource "openrouter_api_key" "affirmancy" {
  name         = var.affirmancy_key_name
  workspace_id = openrouter_workspace.codebase.id
}

resource "openrouter_guardrail_key_assignment" "affirmancy" {
  guardrail_id = openrouter_guardrail.affirmancy.id
  key_hash     = openrouter_api_key.affirmancy.hash
}

resource "openrouter_api_key" "sempientor" {
  name         = var.sempientor_key_name
  workspace_id = openrouter_workspace.codebase.id
}

resource "openrouter_guardrail_key_assignment" "sempientor" {
  guardrail_id = openrouter_guardrail.sempientor.id
  key_hash     = openrouter_api_key.sempientor.hash
}

# The provider has no preset resource, so the preset is written through
# OpenRouter's preset endpoint, which accepts only a management key. OpenRouter
# tries `models` in order, falling down the list on rate limits, downtime,
# context-length errors and moderation flags. A new version is saved whenever
# the list changes.
resource "terraform_data" "sempientor_preset" {
  triggers_replace = [var.sempientor_models, var.sempientor_preset_slug]

  provisioner "local-exec" {
    command = <<-EOT
      curl --fail-with-body --silent --show-error \
        --request POST "https://openrouter.ai/api/v1/presets/$PRESET_SLUG/chat/completions" \
        --header "Authorization: Bearer $OPENROUTER_MANAGEMENT_KEY" \
        --header "Content-Type: application/json" \
        --data "$PRESET_BODY"
    EOT

    environment = {
      PRESET_SLUG               = var.sempientor_preset_slug
      OPENROUTER_MANAGEMENT_KEY = var.management_key
      PRESET_BODY = jsonencode({
        model        = var.sempientor_models[0]
        models       = var.sempientor_models
        workspace_id = openrouter_workspace.codebase.id
      })
    }
  }
}
