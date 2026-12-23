variable "project" {
  description = "Name of the project, which names its namespace, database role, and Secrets."
  type        = string
}

variable "platform_namespace" {
  description = "Namespace of the shared Postgres cluster, which reads the role's password."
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
}
