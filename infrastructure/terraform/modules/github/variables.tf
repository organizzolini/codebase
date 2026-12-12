variable "owner" {
  description = "Account or organization that owns the repository."
  type        = string
}

variable "repository" {
  description = "Repository whose settings, ruleset, variables, and secrets this module manages."
  type        = string
}

variable "github_token" {
  description = "Token with Administration, Variables, and Secrets write on the repository."
  type        = string
  sensitive   = true
}

variable "openwiki_model_id" {
  description = "OpenRouter preset model ID (@preset/<slug>) for the Refresh Documentation workflow."
  type        = string
}

variable "sempientor_model_id" {
  description = "OpenRouter preset model ID (@preset/<slug>) the sempientor application calls."
  type        = string
}

variable "sempientor_openrouter_api_key" {
  description = "Value of the sempientor OpenRouter key, published as the SEMPIENTOR_OPENROUTER_API_KEY Actions secret."
  type        = string
  sensitive   = true
}

variable "sempientor_embedding_model" {
  description = "Free OpenRouter embedding model the sempientor application calls."
  type        = string
}

variable "sempientor_embedding_dimensions" {
  description = "Output dimensions of the sempientor embedding model."
  type        = number
}

variable "nx_cache_bucket" {
  description = "Object Storage bucket label for the shared Nx cache."
  type        = string
}

variable "nx_cache_endpoint" {
  description = "HTTPS S3 endpoint for the shared Nx cache bucket."
  type        = string
}

variable "nx_cache_read_only_access_key_id" {
  description = "Read-only Object Storage access key ID for pull request Nx cache reads."
  type        = string
  sensitive   = true
}

variable "nx_cache_read_only_secret_access_key" {
  description = "Read-only Object Storage secret access key for pull request Nx cache reads."
  type        = string
  sensitive   = true
}

variable "nx_cache_read_write_access_key_id" {
  description = "Read-write Object Storage access key ID for trusted Nx cache writes."
  type        = string
  sensitive   = true
}

variable "nx_cache_read_write_secret_access_key" {
  description = "Read-write Object Storage secret access key for trusted Nx cache writes."
  type        = string
  sensitive   = true
}

variable "kubeconfig" {
  description = "Decoded kubeconfig published as the KUBECONFIG Actions secret."
  type        = string
  sensitive   = true
}
