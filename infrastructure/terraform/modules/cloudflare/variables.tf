variable "account_id" {
  description = "Cloudflare account that owns the tunnel and zone."
  type        = string
}

variable "zone_id" {
  description = "ID of the existing organizzolini.net zone."
  type        = string
}

variable "hostname" {
  description = "Public host the tunnel serves."
  type        = string
}

variable "enumerrans_hostname" {
  description = "Public host the tunnel serves Enumerrans on."
  type        = string
}
