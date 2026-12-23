variable "namespace" {
  description = "Namespace of the service account and of the postgres-reader Secret."
  type        = string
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
