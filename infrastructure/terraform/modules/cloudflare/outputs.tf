output "tunnel_token" {
  description = "Connector token for the organizzolini Cloudflare Tunnel."
  value       = data.cloudflare_zero_trust_tunnel_cloudflared_token.organizzolini.token
  sensitive   = true
}

output "zone_name" {
  description = "Name of the managed Cloudflare DNS zone."
  value       = cloudflare_zone.organizzolini_net.name
}

output "tunnel_id" {
  description = "ID of the organizzolini Cloudflare Tunnel, which public addresses point at."
  value       = cloudflare_zero_trust_tunnel_cloudflared.organizzolini.id
}

output "ingress_rules" {
  description = "The tunnel's routes in matching order, the 404 rule included."
  value       = cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress
}
