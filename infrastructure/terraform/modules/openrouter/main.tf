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

# Backstop for the preset: whatever the ranked list says, the key can only call
# these models and can only spend up to the cap. affirmancy-cli runs on the same
# key, so the non-free models it may call are allowed here; the preset stays free.
resource "openrouter_guardrail" "refresh_documentation" {
  name           = "refresh-documentation"
  workspace_id   = openrouter_workspace.codebase.id
  allowed_models = concat(var.guardrail_allowed_models, var.guardrail_non_free_models)
  limit_usd      = var.refresh_documentation_limit_usd
  reset_interval = "monthly"
}

# Sempientor gets its own guardrail, key, and preset, so its daily free-request
# count is separate from the refresh-documentation job's. Its embedding model is
# allowed beside its generation models; the preset itself only routes text.
resource "openrouter_guardrail" "sempientor" {
  name           = "sempientor"
  workspace_id   = openrouter_workspace.codebase.id
  allowed_models = distinct(concat(var.sempientor_models, var.sempientor_guardrail_allowed_models))
  limit_usd      = var.sempientor_limit_usd
  reset_interval = "monthly"
}

# The key the refresh-documentation job already uses, imported by hash rather than created,
# so its value stays as it is in the `OPENROUTER_API_KEY` secret. `limit` and `limit_reset`
# are left out on purpose: an undeclared setting keeps the value the key already has.
data "openrouter_api_keys" "workspace" {
  workspace_id = var.workspace_id
}

locals {
  # A pinned hash skips the lookup, which a plan under a mock provider cannot make.
  refresh_documentation_key_hash = var.refresh_documentation_key_hash != null ? var.refresh_documentation_key_hash : one([
    for key in data.openrouter_api_keys.workspace.data : key
    if key.name == var.refresh_documentation_key_name
  ]).hash
}

resource "openrouter_api_key" "refresh_documentation" {
  name         = var.refresh_documentation_key_name
  workspace_id = openrouter_workspace.codebase.id
}

resource "openrouter_guardrail_key_assignment" "refresh_documentation" {
  guardrail_id = openrouter_guardrail.refresh_documentation.id
  key_hash     = openrouter_api_key.refresh_documentation.hash
}

# The provider has no preset resource, so the preset is written through
# OpenRouter's preset endpoint, which accepts only a management key. OpenRouter
# tries `models` in order, falling down the list on rate limits, downtime,
# context-length errors and moderation flags. A new version is saved whenever
# the list changes.
resource "terraform_data" "refresh_documentation_preset" {
  triggers_replace = [var.models, var.preset_slug]

  provisioner "local-exec" {
    command = <<-EOT
      curl --fail-with-body --silent --show-error \
        --request POST "https://openrouter.ai/api/v1/presets/$PRESET_SLUG/chat/completions" \
        --header "Authorization: Bearer $OPENROUTER_MANAGEMENT_KEY" \
        --header "Content-Type: application/json" \
        --data "$PRESET_BODY"
    EOT

    environment = {
      PRESET_SLUG               = var.preset_slug
      OPENROUTER_MANAGEMENT_KEY = var.management_key
      PRESET_BODY = jsonencode({
        model        = var.models[0]
        models       = var.models
        workspace_id = openrouter_workspace.codebase.id
      })
    }
  }
}

resource "openrouter_api_key" "sempientor" {
  name         = var.sempientor_key_name
  workspace_id = openrouter_workspace.codebase.id
}

resource "openrouter_guardrail_key_assignment" "sempientor" {
  guardrail_id = openrouter_guardrail.sempientor.id
  key_hash     = openrouter_api_key.sempientor.hash
}

# Same preset endpoint as refresh-documentation, with sempientor's own slug and
# ranked list.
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
