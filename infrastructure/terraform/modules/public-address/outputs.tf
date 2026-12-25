output "ingress_rules" {
  description = "The host's tunnel routes in matching order: /graphql to the API, then everything else to the web."
  value = [
    {
      hostname = var.hostname
      path     = "^/graphql"
      service  = "http://${var.project}-api.${var.project}.svc.cluster.local:80"
    },
    {
      hostname = var.hostname
      path     = null
      service  = "http://${var.project}-web.${var.project}.svc.cluster.local:80"
    },
  ]
}

output "record" {
  description = "The public host's DNS record."
  value = {
    name    = cloudflare_dns_record.public_address.name
    zone_id = cloudflare_dns_record.public_address.zone_id
    type    = cloudflare_dns_record.public_address.type
    content = cloudflare_dns_record.public_address.content
    proxied = cloudflare_dns_record.public_address.proxied
  }
}
