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
