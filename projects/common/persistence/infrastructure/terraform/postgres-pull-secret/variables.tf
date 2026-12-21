variable "namespace" {
  description = "Namespace of the Postgres cluster, where the pull Secret must exist."
  type        = string
}

variable "registry_username" {
  description = "GitHub login that owns the token the cluster pulls images with."
  type        = string
}

variable "registry_token" {
  description = "Token with the read:packages scope, which lets the cluster pull the private ghcr.io images."
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.registry_token) > 0
    error_message = "Set a token with the read:packages scope, or the cluster cannot pull the private images."
  }
}
