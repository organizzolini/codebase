mock_provider "kubernetes" {}

# The cluster fills the token in after the Secret is created, so a fixed one lets the output be asserted in a plan.
override_resource {
  target          = kubernetes_secret_v1.token
  override_during = plan
  values = {
    data = { token = "mock-reader-token" }
  }
}

variables {
  namespace                    = "organizzolini"
  port_forward_namespaces      = ["organizzolini", "caelundas", "enumerrans"]
  server                       = "https://cluster.example.com"
  certificate_authority_data   = "bW9jay1jYQ=="
  postgres_reader_secret_names = ["fixture-postgres-reader", "sample-postgres-reader"]
}

run "the_account_reads_and_forwards_ports_and_nothing_more" {
  command = plan

  assert {
    condition = alltrue([
      for rule in concat(
        kubernetes_cluster_role_v1.reader.rule,
        kubernetes_role_v1.postgres.rule,
        flatten([for role in kubernetes_role_v1.port_forward : role.rule]),
        ) : !contains(rule.resources, "secrets") || (
        rule.resource_names != null && toset(rule.resource_names) == toset(["fixture-postgres-reader", "sample-postgres-reader"])
      )
    ])
    error_message = "The only Secrets any rule may name are the read-only logins given."
  }

  assert {
    condition = alltrue([
      for rule in concat(
        kubernetes_cluster_role_v1.reader.rule,
        kubernetes_role_v1.postgres.rule,
        flatten([for role in kubernetes_role_v1.port_forward : role.rule]),
        ) : !contains(rule.api_groups, "*") && (!contains(rule.api_groups, "") || alltrue([
          for resource in rule.resources : contains(["nodes", "persistentvolumes", "pods/portforward", "secrets"], resource)
      ]))
    ])
    error_message = "A core rule may name only nodes, persistentvolumes, pods/portforward and secrets."
  }

  # A test cannot list a module's resources, so this reads them from the source: a new one must be added here and to the assertions above.
  assert {
    condition = toset(flatten([
      for name in fileset(path.module, "*.tf") : regexall("(?m)^(?:resource|module) \"[^\n{]*[^ \n{]", file("${path.module}/${name}"))
      ])) == toset([
      "resource \"kubernetes_service_account_v1\" \"reader\"",
      "resource \"kubernetes_secret_v1\" \"token\"",
      "resource \"kubernetes_cluster_role_v1\" \"reader\"",
      "resource \"kubernetes_cluster_role_binding_v1\" \"view\"",
      "resource \"kubernetes_cluster_role_binding_v1\" \"reader\"",
      "resource \"kubernetes_role_v1\" \"port_forward\"",
      "resource \"kubernetes_role_v1\" \"postgres\"",
      "resource \"kubernetes_role_binding_v1\" \"port_forward\"",
      "resource \"kubernetes_role_binding_v1\" \"postgres\"",
    ])
    error_message = "A new resource or module here must be covered by these assertions, then listed."
  }

  assert {
    condition = alltrue([
      for rule in concat(
        kubernetes_cluster_role_v1.reader.rule,
        kubernetes_role_v1.postgres.rule,
        flatten([for role in kubernetes_role_v1.port_forward : role.rule]),
        ) : alltrue([
          for verb in rule.verbs : contains(["get", "list", "watch"], verb) || (
            verb == "create" && toset(rule.resources) == toset(["pods/portforward"])
          )
      ])
    ])
    error_message = "The only verb that is not a read may be create on pods/portforward."
  }

  assert {
    condition = toset([for role in kubernetes_role_v1.port_forward : role.metadata[0].namespace]) == toset(["organizzolini", "caelundas", "enumerrans"]) && toset([
      for binding in kubernetes_role_binding_v1.port_forward : binding.metadata[0].namespace
    ]) == toset(["organizzolini", "caelundas", "enumerrans"])
    error_message = "Port forwarding must be granted in the three application namespaces only."
  }

  assert {
    condition     = kubernetes_cluster_role_binding_v1.view.role_ref[0].name == "view" && kubernetes_cluster_role_binding_v1.reader.role_ref[0].name == "cluster-reader"
    error_message = "The account must be bound to view and to cluster-reader."
  }

  assert {
    condition = alltrue([
      for subject in concat(
        kubernetes_cluster_role_binding_v1.view.subject,
        kubernetes_cluster_role_binding_v1.reader.subject,
        kubernetes_role_binding_v1.postgres.subject,
        flatten([for binding in kubernetes_role_binding_v1.port_forward : binding.subject]),
      ) : subject.kind == "ServiceAccount" && subject.name == "cluster-reader" && subject.namespace == "organizzolini"
    ])
    error_message = "Every binding must name only the cluster-reader service account."
  }

  assert {
    condition     = kubernetes_secret_v1.token.type == "kubernetes.io/service-account-token" && kubernetes_secret_v1.token.metadata[0].annotations["kubernetes.io/service-account.name"] == "cluster-reader"
    error_message = "The token Secret must belong to the cluster-reader service account."
  }
}

# A rule with no resource names allows every Secret, so an empty set must never plan.
run "an_empty_set_of_secrets_is_refused" {
  command = plan

  variables {
    postgres_reader_secret_names = []
  }

  expect_failures = [var.postgres_reader_secret_names]
}

run "the_kubeconfig_holds_this_account" {
  command = plan

  assert {
    condition     = issensitive(output.kubeconfig)
    error_message = "The kubeconfig holds a token, so it must be sensitive."
  }

  assert {
    condition     = nonsensitive(yamldecode(output.kubeconfig).users[0].user.token == "mock-reader-token")
    error_message = "The kubeconfig must hold this account's token."
  }

  assert {
    condition     = nonsensitive(yamldecode(output.kubeconfig).clusters[0].cluster.server == "https://cluster.example.com" && yamldecode(output.kubeconfig).clusters[0].cluster["certificate-authority-data"] == "bW9jay1jYQ==" && yamldecode(output.kubeconfig).contexts[0].context.namespace == "organizzolini" && yamldecode(output.kubeconfig)["current-context"] == yamldecode(output.kubeconfig).contexts[0].name)
    error_message = "The kubeconfig must point at the cluster, in the organizzolini namespace."
  }
}
