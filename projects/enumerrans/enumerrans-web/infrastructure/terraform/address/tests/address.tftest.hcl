mock_provider "cloudflare" {}

variables {
  zone_id   = "fedcba9876543210fedcba9876543210"
  tunnel_id = "0123456789abcdef0123456789abcdef"
}

run "serves_enumerrans_on_its_public_host" {
  command = plan

  assert {
    condition     = jsonencode(output.record) == jsonencode({ name = "enumerrans.organizzolini.net", zone_id = "fedcba9876543210fedcba9876543210", type = "CNAME", content = "0123456789abcdef0123456789abcdef.cfargotunnel.com", proxied = true })
    error_message = "The public host must be a proxied CNAME to the tunnel."
  }

  assert {
    condition = jsonencode([for rule in output.ingress_rules : [rule.hostname, rule.path, rule.service]]) == jsonencode([
      ["enumerrans.organizzolini.net", "^/graphql", "http://enumerrans-api.enumerrans.svc.cluster.local:80"],
      ["enumerrans.organizzolini.net", null, "http://enumerrans-web.enumerrans.svc.cluster.local:80"],
    ])
    error_message = "The host must send /graphql to the API and everything else to the web."
  }
}
