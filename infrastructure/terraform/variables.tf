variable "linode_token" {
  description = "A Linode API token with Object Storage and Kubernetes read and write."
  type        = string
  sensitive   = true
}

variable "object_storage_region" {
  description = "Region of every Object Storage bucket, as the Linode API names it: us-iad-2, whose S3 endpoint is us-iad-18."
  type        = string
  default     = "us-iad-2"
}

variable "nx_cache_bucket_label" {
  description = "Label of the Object Storage bucket the shared Nx cache stores task outputs in."
  type        = string
  default     = "organizzolini-nx-cache"
}

variable "terraform_state_bucket_label" {
  description = "Label of the Object Storage bucket that holds the Terraform state: one `organizzolini.tfstate` object."
  type        = string
  default     = "organizzolini-terraform-state"
}

variable "postgres_backups_bucket_label" {
  description = "Label of the Object Storage bucket CloudNativePG archives Postgres backups to."
  type        = string
  default     = "organizzolini-postgres-backups"
}

variable "github_token" {
  description = "A token that can write Actions variables and secrets on the repository."
  type        = string
  sensitive   = true
}

variable "cloudflare_api_token" {
  description = "A Cloudflare API token scoped as the README's Terraform section describes."
  type        = string
  sensitive   = true
}

variable "cloudflare_account_id" {
  description = "Cloudflare account that owns the tunnel."
  type        = string
}

variable "cloudflare_zone_id" {
  description = "ID of the existing organizzolini.net zone, imported rather than created."
  type        = string
}

variable "region" {
  description = "Linode region of the cluster."
  type        = string
  default     = "us-east"
}

variable "node_type" {
  # Shared g6-standard-4 (4 CPUs, 8 GB), not dedicated, for cost: contention is unmeasured.
  # The decade target does not need 4 CPUs; they cut century latency by about a third.
  # See projects/caelundas/caelundas-db/infrastructure/benchmark/README.md.
  description = "Linode plan of each node in the cluster pool."
  type        = string
  default     = "g6-standard-4"
}

variable "hostname" {
  description = "Public host the tunnel serves."
  type        = string
  default     = "caelundas.organizzolini.net"
}

variable "enumerrans_hostname" {
  description = "Public host the tunnel serves Enumerrans on."
  type        = string
  default     = "enumerrans.organizzolini.net"
}

variable "owner" {
  description = "Account or organization that owns the repository."
  type        = string
  default     = "organizzolini"
}

variable "repository" {
  description = "Repository whose settings, Actions variables, and Actions secrets this root manages."
  type        = string
  default     = "codebase"
}

variable "openrouter_management_key" {
  description = "An OpenRouter Management API key (sk-or-mgmt-...)."
  type        = string
  sensitive   = true
}

variable "refresh_documentation_key_name" {
  description = "Name of the existing OpenRouter key to import for the refresh-documentation job."
  type        = string
  default     = "Default key"
}

variable "refresh_documentation_key_hash" {
  description = "Hash of that key. Null looks it up by name; a value skips the lookup."
  type        = string
  default     = null
}

variable "workspace_id" {
  description = "ID of the existing OpenRouter workspace to import."
  type        = string
  default     = "a55a93d8-c818-5cf7-9119-f46e67835043"
}

variable "models" {
  description = "Models OpenRouter may route to, ranked: the first is tried first and each later one is a fallback when it is rate-limited, down or rejects the request. Only :free models are allowed, to keep requests free. Each needs tool calling and 16,384 output tokens, which the documentation refresh asks for, and the fallback comes from another provider than the first."
  type        = list(string)
  default = [
    "google/gemma-4-31b-it:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free",
  ]

  validation {
    condition     = length(var.models) > 0
    error_message = "List at least one model."
  }

  validation {
    condition     = alltrue([for model in var.models : endswith(model, ":free")])
    error_message = "List only :free models, so requests stay free."
  }
}

variable "guardrail_allowed_models" {
  description = "Models the refresh-documentation guardrail permits, as OpenRouter now stores them: dated slugs, the free embedding models it added, and the free models affirmancy-cli calls by name. A superset of `models`, so the preset's choices stay allowed."
  type        = list(string)
  default = [
    "google/gemma-4-31b-it-20260402:free",
    "nvidia/nemotron-3-ultra-550b-a55b-20260604:free",
    "nvidia/nemotron-3-embed-1b-20260716:free",
    "nvidia/nemotron-3.5-embed-1b-20261021:free",
    "nvidia/nemotron-3.5-embed-8b-20261021:free",
    "google/gemma-4-26b-a4b-it-20260403:free",
    "nvidia/nemotron-3.5-super-vl-20261015:free",
  ]

  validation {
    condition     = alltrue([for model in var.guardrail_allowed_models : endswith(model, ":free")])
    error_message = "List only :free models, so requests stay free."
  }
}

variable "guardrail_non_free_models" {
  description = "Non-free models the refresh-documentation guardrail also permits, as dated slugs. affirmancy-cli uses the same key and calls them by name; the preset never routes to them."
  type        = list(string)
  default     = ["anthropic/claude-haiku-5.5-20261007"]
}

variable "refresh_documentation_limit_usd" {
  description = "Monthly spend cap in USD for the refresh-documentation guardrail."
  type        = number
  default     = 5
}

variable "preset_slug" {
  description = "Slug of the preset the workflow calls as @preset/<slug>."
  type        = string
  default     = "refresh-documentation"
}

variable "sempientor_models" {
  description = "Ranked :free models the sempientor preset routes text generation to, in the same fallback order as models. Only :free models are allowed, to keep requests free."
  type        = list(string)
  default = [
    "google/gemma-4-31b-it:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free",
  ]

  validation {
    condition     = length(var.sempientor_models) > 0 && alltrue([for model in var.sempientor_models : endswith(model, ":free")])
    error_message = "List at least one :free model, so requests stay free."
  }
}

variable "sempientor_guardrail_allowed_models" {
  description = "Models the sempientor guardrail permits beside sempientor_models: the dated slugs of its text models, the free embedding model nvidia/nemotron-3.5-embed-8b:free (4096 native dimensions), the 1b embedding model, and gemma-4-26b, in dated and undated slugs."
  type        = list(string)
  default = [
    "google/gemma-4-31b-it-20260402:free",
    "nvidia/nemotron-3-ultra-550b-a55b-20260604:free",
    "nvidia/nemotron-3.5-embed-8b:free",
    "nvidia/nemotron-3.5-embed-8b-20261021:free",
    "nvidia/nemotron-3.5-embed-1b:free",
    "nvidia/nemotron-3.5-embed-1b-20261021:free",
    "google/gemma-4-26b-a4b-it:free",
    "google/gemma-4-26b-a4b-it-20260403:free",
  ]

  validation {
    condition     = alltrue([for model in var.sempientor_guardrail_allowed_models : endswith(model, ":free")])
    error_message = "List only :free models, so requests stay free."
  }
}

variable "sempientor_limit_usd" {
  description = "Monthly spend cap in USD for the sempientor guardrail."
  type        = number
  default     = 5
}

variable "sempientor_embedding_model" {
  description = "Free embedding model sempientor calls through /api/v1/embeddings. It must be in sempientor_guardrail_allowed_models, or the guardrail answers 404 model-ignored-by-guardrail."
  type        = string
  default     = "nvidia/nemotron-3.5-embed-8b:free"

  validation {
    condition     = endswith(var.sempientor_embedding_model, ":free")
    error_message = "Use a :free embedding model, so requests stay free."
  }
}

variable "sempientor_embedding_dimensions" {
  description = "Output dimensions of sempientor_embedding_model. 4096 is its native size, so the pgvector column must match it."
  type        = number
  default     = 4096
}

variable "sempientor_preset_slug" {
  description = "Slug of the preset sempientor calls as @preset/<slug>."
  type        = string
  default     = "sempientor"
}

variable "ghcr_pull_username" {
  description = "GitHub login that owns ghcr_pull_token."
  type        = string
  default     = "JimmyPaolini"
}

variable "ghcr_pull_token" {
  description = "Classic token with only the read:packages scope, which the cluster pulls the private ghcr.io images with."
  type        = string
  sensitive   = true
}
