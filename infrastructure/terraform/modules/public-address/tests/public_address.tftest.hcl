mock_provider "cloudflare" {}

variables {
  project   = "caelundas"
  hostname  = "caelundas.organizzolini.net"
  zone_id   = "fedcba9876543210fedcba9876543210"
  tunnel_id = "0123456789abcdef0123456789abcdef"
}

run "graphql_goes_to_the_api_before_everything_else_goes_to_the_web" {
  command = plan

  assert {
    condition     = length(output.ingress_rules) == 2 && output.ingress_rules[0].hostname == "caelundas.organizzolini.net" && output.ingress_rules[0].path == "^/graphql" && output.ingress_rules[0].service == "http://caelundas-api.caelundas.svc.cluster.local:80"
    error_message = "The first ingress rule must send /graphql on the public host to the API on port 80."
  }

  assert {
    condition     = output.ingress_rules[1].hostname == "caelundas.organizzolini.net" && output.ingress_rules[1].path == null && output.ingress_rules[1].service == "http://caelundas-web.caelundas.svc.cluster.local:80"
    error_message = "The second ingress rule must send the public host's other paths to the web on port 80."
  }
}

run "the_record_is_a_proxied_cname_to_the_tunnel" {
  command = plan

  assert {
    condition     = cloudflare_dns_record.public_address.type == "CNAME" && cloudflare_dns_record.public_address.proxied == true && cloudflare_dns_record.public_address.ttl == 1 && cloudflare_dns_record.public_address.name == "caelundas.organizzolini.net" && cloudflare_dns_record.public_address.zone_id == "fedcba9876543210fedcba9876543210" && cloudflare_dns_record.public_address.content == "0123456789abcdef0123456789abcdef.cfargotunnel.com"
    error_message = "The record must be a proxied CNAME from the public host to the tunnel's cfargotunnel.com name."
  }

  assert {
    condition     = output.record == { name = "caelundas.organizzolini.net", zone_id = "fedcba9876543210fedcba9876543210", type = "CNAME", content = "0123456789abcdef0123456789abcdef.cfargotunnel.com", proxied = true }
    error_message = "The record output must describe the record."
  }
}
