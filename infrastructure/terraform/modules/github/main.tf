terraform {
  required_version = ">= 1.7"

  required_providers {
    github = {
      source  = "integrations/github"
      version = "~> 6.0"
    }
  }
}

# The model the Refresh Documentation workflow calls: the OpenRouter preset,
# so its ranked fallback list is changed in Terraform and not in the workflow.
resource "github_actions_variable" "openwiki_model_id" {
  repository    = var.repository
  variable_name = "OPENWIKI_MODEL_ID"
  value         = var.openwiki_model_id
}

# The sempientor application's OpenRouter preset and its embedding model, read as
# SEMPIENTOR_MODEL_ID, SEMPIENTOR_EMBEDDING_MODEL, and SEMPIENTOR_EMBEDDING_DIMENSIONS.
resource "github_actions_variable" "sempientor_model_id" {
  repository    = var.repository
  variable_name = "SEMPIENTOR_MODEL_ID"
  value         = var.sempientor_model_id
}

# The sempientor application's OpenRouter key, created here, so its value reaches GitHub
# as a secret rather than being copied by hand.
resource "github_actions_secret" "sempientor_openrouter_api_key" {
  repository      = var.repository
  secret_name     = "SEMPIENTOR_OPENROUTER_API_KEY"
  plaintext_value = var.sempientor_openrouter_api_key
}

resource "github_actions_variable" "sempientor_embedding_model" {
  repository    = var.repository
  variable_name = "SEMPIENTOR_EMBEDDING_MODEL"
  value         = var.sempientor_embedding_model
}

resource "github_actions_variable" "sempientor_embedding_dimensions" {
  repository    = var.repository
  variable_name = "SEMPIENTOR_EMBEDDING_DIMENSIONS"
  value         = tostring(var.sempientor_embedding_dimensions)
}

# Where the shared Nx cache lives, read by CI as NX_SHARED_CACHE_REMOTE_*.
resource "github_actions_variable" "nx_cache_bucket" {
  repository    = var.repository
  variable_name = "NX_CACHE_BUCKET"
  value         = var.nx_cache_bucket
}

resource "github_actions_variable" "nx_cache_endpoint" {
  repository    = var.repository
  variable_name = "NX_CACHE_ENDPOINT"
  value         = var.nx_cache_endpoint
}

resource "github_actions_variable" "nx_cache_region" {
  repository    = var.repository
  variable_name = "NX_CACHE_REGION"
  value         = "us-east-1"
}

# The keys CI signs bucket requests with: read-only for pull request runs,
# read-write for trusted ones. Their permissions are set on the keys in
# modules/linode, so a run cannot widen them.
resource "github_actions_secret" "nx_cache_read_only_access_key_id" {
  repository      = var.repository
  secret_name     = "NX_CACHE_READ_ONLY_ACCESS_KEY_ID"
  plaintext_value = var.nx_cache_read_only_access_key_id
}

resource "github_actions_secret" "nx_cache_read_only_secret_access_key" {
  repository      = var.repository
  secret_name     = "NX_CACHE_READ_ONLY_SECRET_ACCESS_KEY"
  plaintext_value = var.nx_cache_read_only_secret_access_key
}

resource "github_actions_secret" "nx_cache_read_write_access_key_id" {
  repository      = var.repository
  secret_name     = "NX_CACHE_READ_WRITE_ACCESS_KEY_ID"
  plaintext_value = var.nx_cache_read_write_access_key_id
}

resource "github_actions_secret" "nx_cache_read_write_secret_access_key" {
  repository      = var.repository
  secret_name     = "NX_CACHE_READ_WRITE_SECRET_ACCESS_KEY"
  plaintext_value = var.nx_cache_read_write_secret_access_key
}

# The repository itself, imported as it is configured. Destroying it would
# delete the codebase, so Terraform refuses to, and archives it if it ever does.
resource "github_repository" "codebase" {
  name               = var.repository
  description        = "organizzolini codebase"
  visibility         = "public"
  topics             = []
  archive_on_destroy = true

  has_discussions = true
  has_issues      = true
  has_projects    = true
  has_wiki        = true

  # Squash merges only, with the pull request title and body as the commit.
  allow_merge_commit          = false
  allow_rebase_merge          = false
  allow_squash_merge          = true
  squash_merge_commit_title   = "PR_TITLE"
  squash_merge_commit_message = "PR_BODY"

  # Merge commits are off; these are the values the repository holds, which the
  # provider would otherwise replace with its own defaults.
  merge_commit_title   = "PR_TITLE"
  merge_commit_message = "BLANK"

  allow_auto_merge            = true
  allow_update_branch         = true
  delete_branch_on_merge      = true
  web_commit_signoff_required = true

  security_and_analysis {
    secret_scanning {
      status = "enabled"
    }
    secret_scanning_push_protection {
      status = "enabled"
    }
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "github_repository_dependabot_security_updates" "codebase" {
  repository = github_repository.codebase.name
  enabled    = true
}

resource "github_repository_vulnerability_alerts" "codebase" {
  repository = github_repository.codebase.name
  enabled    = true
}

locals {
  # GitHub Actions, the app every required check comes from.
  github_actions_integration_id = 15368

  required_checks = [
    "🕵️ Secure",
    "🧑‍⚕️ Static",
    "🧶 Lint",
    "💂 Guard",
    "🔬 Callidescope Restrict",
    "🕸️ Codependix Bound",
    "⏲️ Codometer Limit",
    "👔 Conformetry Validate",
    "👷 Build",
    "🤵 End to End IC Suite",
    "🧑‍🚀 Infrastructure",
    "🧑‍🏭 Devcontainer",
    "👮 Enforce",
    "🧑‍⚖️ Comply",
    "🧑‍🔬 Test Affirmancy",
    "🧑‍🔬 Test Caelundas",
    "🧑‍🔬 Test Codebase",
    "🧑‍🔬 Test Common",
    "🧑‍🔬 Test IC Suite",
    "🧑‍🔬 Test Lexico",
    "🧑‍🔬 Test Meanderaw",
    "Analyze (actions)",
    "Analyze (javascript-typescript)",
    "Analyze (python)",
  ]
}

resource "github_repository_ruleset" "main" {
  name        = "main"
  repository  = github_repository.codebase.name
  target      = "branch"
  enforcement = "active"

  # GitHub reports no ID for this actor, which the provider reads as 0.
  bypass_actors {
    actor_id    = 0
    actor_type  = "OrganizationAdmin"
    bypass_mode = "always"
  }

  conditions {
    ref_name {
      include = ["~DEFAULT_BRANCH"]
      exclude = []
    }
  }

  rules {
    non_fast_forward        = true
    required_linear_history = true
    required_signatures     = true

    pull_request {
      allowed_merge_methods             = ["squash"]
      dismiss_stale_reviews_on_push     = true
      require_code_owner_review         = true
      require_last_push_approval        = false
      required_approving_review_count   = 0
      required_review_thread_resolution = true
    }

    required_status_checks {
      do_not_enforce_on_create             = true
      strict_required_status_checks_policy = false

      dynamic "required_check" {
        for_each = local.required_checks

        content {
          context        = required_check.value
          integration_id = local.github_actions_integration_id
        }
      }
    }

    required_code_scanning {
      required_code_scanning_tool {
        alerts_threshold          = "errors"
        security_alerts_threshold = "high_or_higher"
        tool                      = "CodeQL"
      }
    }

    merge_queue {
      check_response_timeout_minutes    = 32
      grouping_strategy                 = "ALLGREEN"
      max_entries_to_build              = 6
      max_entries_to_merge              = 6
      merge_method                      = "SQUASH"
      min_entries_to_merge              = 1
      min_entries_to_merge_wait_minutes = 6
    }
  }
}

# Re-applies the two ruleset settings `integrations/github` does not model yet
# (`code_quality` and `pull_request.require_extra_approval_for_unattributed_changes`)
# after any apply that updates `github_repository_ruleset.main`. The provider
# ignores both on read, so restoring them does not cause drift on subsequent plans.
resource "terraform_data" "main_ruleset_unsupported_rules" {
  triggers_replace = [
    github_repository_ruleset.main.rules,
  ]

  provisioner "local-exec" {
    command = <<-EOT
      gh api "repos/$OWNER/$REPOSITORY/rulesets/$RULESET_ID" \
        | jq '{
            name,
            target,
            enforcement,
            bypass_actors: [.bypass_actors[] | {actor_id, actor_type, bypass_mode}],
            conditions,
            rules: (
              [
                .rules[]
                | if .type == "pull_request" then
                    .parameters.require_extra_approval_for_unattributed_changes = true
                  else
                    .
                  end
                | select(.type != "code_quality")
              ] + [
                {
                  type: "code_quality",
                  parameters: {
                    severity: "errors"
                  }
                }
              ]
            )
          }' \
        | gh api --method PUT "repos/$OWNER/$REPOSITORY/rulesets/$RULESET_ID" --input - >/dev/null
    EOT

    environment = {
      GH_TOKEN   = var.github_token
      OWNER      = var.owner
      REPOSITORY = var.repository
      RULESET_ID = github_repository_ruleset.main.ruleset_id
    }
  }
}

# The cluster's kubeconfig, for the workflows that reach the cluster. A GitHub secret write
# never touches the cluster API, so it does not wait for the readiness check.
resource "github_actions_secret" "kubeconfig" {
  repository      = var.repository
  secret_name     = "KUBECONFIG"
  plaintext_value = var.kubeconfig
}
