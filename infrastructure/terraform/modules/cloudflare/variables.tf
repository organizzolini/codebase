variable "account_id" {
  description = "Cloudflare account that owns the tunnel and zone."
  type        = string
}

variable "ingress_rules" {
  description = "Tunnel routes in matching order. The 404 rule for everything else follows them."
  type = list(object({
    hostname = string
    path     = optional(string)
    service  = string
  }))
}
