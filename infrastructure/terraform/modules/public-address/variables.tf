variable "project" {
  description = "Project whose API and web Services, in the namespace of its name, answer the public host."
  type        = string
}

variable "hostname" {
  description = "Public host the tunnel serves the project on."
  type        = string
}

variable "zone_id" {
  description = "ID of the zone the public host sits under."
  type        = string
}

variable "tunnel_id" {
  description = "ID of the tunnel the public host points at."
  type        = string
}
