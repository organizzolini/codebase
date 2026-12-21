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
  account_id          = "0123456789abcdef0123456789abcdef"
  zone_id             = "fedcba9876543210fedcba9876543210"
  hostname            = "caelundas.organizzolini.net"
  enumerrans_hostname = "enumerrans.organizzolini.net"
}

run "the_tunnel_sends_graphql_to_the_api_and_everything_else_to_the_web" {
  command = plan

  assert {
    condition     = cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[0].hostname == "caelundas.organizzolini.net" && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[0].path == "^/graphql" && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[0].service == "http://caelundas-api.caelundas.svc.cluster.local:80"
    error_message = "The first ingress rule must send /graphql on the public host to the API on port 80."
  }

  assert {
    condition     = cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[1].hostname == "caelundas.organizzolini.net" && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[1].service == "http://caelundas-web.caelundas.svc.cluster.local:80"
    error_message = "The second ingress rule must send the public host's other paths to the web on port 80."
  }

  assert {
    condition     = cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[2].hostname == "enumerrans.organizzolini.net" && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[2].path == "^/graphql" && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[2].service == "http://enumerrans-api.enumerrans.svc.cluster.local:80"
    error_message = "The third ingress rule must send /graphql on the enumerrans host to the enumerrans API on port 80."
  }

  assert {
    condition     = cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[3].hostname == "enumerrans.organizzolini.net" && cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[3].service == "http://enumerrans-web.enumerrans.svc.cluster.local:80"
    error_message = "The fourth ingress rule must send the enumerrans host's other paths to the enumerrans web on port 80."
  }

  assert {
    condition     = cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[4].service == "http_status:404"
    error_message = "The last ingress rule must answer 404 for anything else."
  }
}

run "the_caelundas_record_is_a_proxied_cname_to_the_tunnel" {
  command = plan

  assert {
    condition     = cloudflare_dns_record.organizzolini_caelundas.type == "CNAME" && cloudflare_dns_record.organizzolini_caelundas.proxied == true && endswith(cloudflare_dns_record.organizzolini_caelundas.content, ".cfargotunnel.com")
    error_message = "The caelundas record must be a proxied CNAME to the tunnel's cfargotunnel.com name."
  }
}

run "the_enumerrans_record_is_a_proxied_cname_to_the_tunnel" {
  command = plan

  assert {
    condition     = cloudflare_dns_record.organizzolini_enumerrans.type == "CNAME" && cloudflare_dns_record.organizzolini_enumerrans.proxied == true && endswith(cloudflare_dns_record.organizzolini_enumerrans.content, ".cfargotunnel.com")
    error_message = "The enumerrans record must be a proxied CNAME to the tunnel's cfargotunnel.com name."
  }
}

run "nothing_outside_organizzolini_net_is_named" {
  command = plan

  assert {
    condition     = endswith(cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[0].hostname, ".organizzolini.net") && endswith(cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[1].hostname, ".organizzolini.net") && "${cloudflare_dns_record.organizzolini_caelundas.name}.organizzolini.net" == "caelundas.organizzolini.net" && endswith(cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[2].hostname, ".organizzolini.net") && endswith(cloudflare_zero_trust_tunnel_cloudflared_config.organizzolini.config.ingress[3].hostname, ".organizzolini.net") && "${cloudflare_dns_record.organizzolini_enumerrans.name}.organizzolini.net" == "enumerrans.organizzolini.net" && output.zone_name == "organizzolini.net"
    error_message = "Every ingress hostname, DNS record, and zone must sit under organizzolini.net."
  }
}
