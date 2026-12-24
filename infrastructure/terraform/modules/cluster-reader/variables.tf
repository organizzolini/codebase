variable "namespace" {
  description = "Namespace of the service account and of the read-only logins' Secrets."
  type        = string
}

variable "postgres_reader_secret_names" {
  description = "Names of the Secrets with each project's Postgres read-only login, the only Secrets the account may read."
  type        = set(string)

  # RBAC reads an empty list of names as every Secret.
  validation {
    condition     = length(var.postgres_reader_secret_names) > 0
    error_message = "Name at least one Secret: a rule with no names would allow reading them all."
  }
}

variable "port_forward_namespaces" {
  description = "Namespaces whose pods the account may forward ports to."
  type        = set(string)
}

variable "server" {
  description = "URL of the cluster's API server."
  type        = string
}

variable "certificate_authority_data" {
  description = "Base64-encoded certificate authority of the cluster's API server."
  type        = string
}
