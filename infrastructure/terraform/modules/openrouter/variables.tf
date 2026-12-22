variable "management_key" {
  description = "An OpenRouter Management API key (sk-or-mgmt-...)."
  type        = string
  sensitive   = true
}

variable "workspace_id" {
  description = "ID of the existing OpenRouter workspace."
  type        = string
}

variable "refresh_documentation_key_name" {
  description = "Name of the existing OpenRouter key for the refresh-documentation job."
  type        = string
}

variable "refresh_documentation_key_hash" {
  description = "Hash of that key. Null looks it up by name; a value skips the lookup."
  type        = string
  default     = null
}

variable "models" {
  description = "Ranked :free models OpenRouter may route to."
  type        = list(string)

  validation {
    condition     = length(var.models) > 0 && alltrue([for model in var.models : endswith(model, ":free")])
    error_message = "List at least one :free model, so requests stay free."
  }
}

variable "guardrail_allowed_models" {
  description = "Models the refresh-documentation guardrail permits."
  type        = list(string)

  validation {
    condition     = alltrue([for model in var.guardrail_allowed_models : endswith(model, ":free")])
    error_message = "List only :free models, so requests stay free."
  }
}

variable "guardrail_non_free_models" {
  description = "Non-free models the refresh-documentation guardrail also permits, for affirmancy-cli, which uses the same key."
  type        = list(string)
  default     = []
}

variable "refresh_documentation_limit_usd" {
  description = "Monthly spend cap in USD for the refresh-documentation guardrail."
  type        = number
}

variable "preset_slug" {
  description = "Slug of the preset the workflow calls as @preset/<slug>."
  type        = string
}

variable "sempientor_key_name" {
  description = "Name of the OpenRouter key the sempientor application uses. Created here, so it has its own daily request count."
  type        = string
  default     = "sempientor"
}

variable "sempientor_models" {
  description = "Ranked :free models the sempientor preset may route text generation to."
  type        = list(string)

  validation {
    condition     = length(var.sempientor_models) > 0 && alltrue([for model in var.sempientor_models : endswith(model, ":free")])
    error_message = "List at least one :free model, so requests stay free."
  }
}

variable "sempientor_guardrail_allowed_models" {
  description = "Models the sempientor guardrail permits besides sempientor_models: the free embedding models and gemma-4-26b, in dated and undated slugs."
  type        = list(string)

  validation {
    condition     = alltrue([for model in var.sempientor_guardrail_allowed_models : endswith(model, ":free")])
    error_message = "List only :free models, so requests stay free."
  }
}

variable "sempientor_limit_usd" {
  description = "Monthly spend cap in USD for the sempientor guardrail."
  type        = number
}

variable "sempientor_preset_slug" {
  description = "Slug of the preset sempientor calls as @preset/<slug>."
  type        = string
  default     = "sempientor"
}
