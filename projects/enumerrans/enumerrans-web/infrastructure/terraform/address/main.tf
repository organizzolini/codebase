terraform {
  required_version = ">= 1.7"

  # Without it, Terraform looks for hashicorp/cloudflare.
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.29"
    }
  }
}

module "public_address" {
  source = "../../../../../../infrastructure/terraform/modules/public-address"

  # Named here, so the requirement above counts as used.
  providers = {
    cloudflare = cloudflare
  }

  project   = "enumerrans"
  hostname  = "enumerrans.organizzolini.net"
  zone_id   = var.zone_id
  tunnel_id = var.tunnel_id
}
