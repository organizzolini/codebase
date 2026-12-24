mock_provider "cloudflare" {}

mock_provider "random" {}

override_resource {
  target          = cloudflare_zero_trust_tunnel_cloudflared.organizzolini
  override_during = plan
  values = {
    id = "0123456789abcdef0123456789abcdef"
  }
}

variables {
  account_id = "0123456789abcdef0123456789abcdef"
  ingress_rules = [
    { hostname = "second.organizzolini.net", path = "^/graphql", service = "http://second-api:80" },
    { hostname = "second.organizzolini.net", service = "http://second-web:80" },
    { hostname = "first.organizzolini.net", service = "http://first-web:80" },
  ]
}

run "the_tunnel_keeps_the_rules_in_the_order_given_and_answers_404_last" {
  command = plan

  assert {
    condition     = [for rule in cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress : rule.service] == ["http://second-api:80", "http://second-web:80", "http://first-web:80", "http_status:404"]
    error_message = "The ingress rules must keep the order given, with the 404 rule last."
  }

  assert {
    condition     = cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[0].hostname == "second.organizzolini.net" && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[0].path == "^/graphql" && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[1].path == null && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[3].hostname == null && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[3].path == null
    error_message = "Each rule must keep its hostname and path, and set neither when it was not given one."
  }

  assert {
    condition     = output.ingress_rules == cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress && output.tunnel_id == "0123456789abcdef0123456789abcdef"
    error_message = "The module must output the tunnel's rules and ID."
  }
}

run "the_zone_is_organizzolini_net" {
  command = plan

  assert {
    condition     = output.zone_name == "organizzolini.net"
    error_message = "The module must manage organizzolini.net."
  }
}
