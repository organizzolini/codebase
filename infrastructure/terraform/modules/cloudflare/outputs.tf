output "tunnel_token" {
  description = "Connector token for the organizzolini Cloudflare Tunnel."
  value       = data.cloudflare_zero_trust_tunnel_cloudflared_token.organizzolini.token
  sensitive   = true
}

output "zone_name" {
  description = "Name of the managed Cloudflare DNS zone."
  value       = cloudflare_zone.organizzolini_net.name
}
