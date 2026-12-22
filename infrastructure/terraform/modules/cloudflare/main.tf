terraform {
  required_version = ">= 1.7"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.29"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }
}

resource "cloudflare_zone" "organizzolini_net" {
  name = "organizzolini.net"

  account = {
    id = var.account_id
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "random_bytes" "tunnel_secret" {
  length = 32
}

resource "cloudflare_zero_trust_tunnel_cloudflared" "organizzolini" {
  account_id    = var.account_id
  name          = "organizzolini"
  config_src    = "cloudflare"
  tunnel_secret = random_bytes.tunnel_secret.base64
}

resource "cloudflare_zero_trust_tunnel_cloudflared_config" "organizzolini" {
  account_id = var.account_id
  tunnel_id  = cloudflare_zero_trust_tunnel_cloudflared.organizzolini.id

  config = {
    ingress = [
      {
        hostname = var.hostname
        path     = "^/graphql"
        service  = "http://caelundas-api.caelundas.svc.cluster.local:80"
      },
      {
        hostname = var.hostname
        service  = "http://caelundas-web.caelundas.svc.cluster.local:80"
      },
      {
        hostname = var.enumerrans_hostname
        path     = "^/graphql"
        service  = "http://enumerrans-api.enumerrans.svc.cluster.local:80"
      },
      {
        hostname = var.enumerrans_hostname
        service  = "http://enumerrans-web.enumerrans.svc.cluster.local:80"
      },
      {
        service = "http_status:404"
      },
    ]
  }
}

resource "cloudflare_dns_record" "organizzolini_caelundas" {
  zone_id = var.zone_id
  name    = var.hostname
  type    = "CNAME"
  content = "${cloudflare_zero_trust_tunnel_cloudflared.organizzolini.id}.cfargotunnel.com"
  proxied = true
  ttl     = 1
}

resource "cloudflare_dns_record" "organizzolini_enumerrans" {
  zone_id = var.zone_id
  name    = var.enumerrans_hostname
  type    = "CNAME"
  content = "${cloudflare_zero_trust_tunnel_cloudflared.organizzolini.id}.cfargotunnel.com"
  proxied = true
  ttl     = 1
}

data "cloudflare_zero_trust_tunnel_cloudflared_token" "organizzolini" {
  account_id = var.account_id
  tunnel_id  = cloudflare_zero_trust_tunnel_cloudflared.organizzolini.id
}
