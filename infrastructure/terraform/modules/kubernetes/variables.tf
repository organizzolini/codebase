variable "postgres_backups_access_key" {
  description = "Access key ID for the Postgres backups Object Storage bucket."
  type        = string
  sensitive   = true
}

variable "postgres_backups_secret_key" {
  description = "Secret access key for the Postgres backups Object Storage bucket."
  type        = string
  sensitive   = true
}

variable "tunnel_token" {
  description = "Connector token for the Cloudflare Tunnel."
  type        = string
  sensitive   = true
}

variable "registry_username" {
  description = "GitHub login that owns the token the shared Postgres cluster pulls private images with."
  type        = string
}

variable "registry_token" {
  description = "Token with the read:packages scope, which lets the shared Postgres cluster pull the private ghcr.io images."
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.registry_token) > 0
    error_message = "Set a token with the read:packages scope, or the cluster cannot pull the private images."
  }
}
