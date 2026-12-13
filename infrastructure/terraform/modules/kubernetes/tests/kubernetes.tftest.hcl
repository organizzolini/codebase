mock_provider "kubernetes" {}

mock_provider "helm" {}

variables {
  postgres_backups_access_key = "mock-access-key"
  postgres_backups_secret_key = "mock-secret-key"
  tunnel_token                = "mock-tunnel-token"
  registry_username           = "mock-user"
  registry_token              = "mock-token"
}

run "the_platform_namespace_and_secrets_sit_where_the_charts_read_them" {
  command = plan

  assert {
    condition     = output.platform_namespace == "organizzolini" && output.backups_secret_name == "postgres-backups"
    error_message = "The platform namespace must be organizzolini and build the postgres-backups Secret."
  }

  assert {
    condition     = kubernetes_secret_v1.cloudflared_token.metadata[0].name == "cloudflared-token" && kubernetes_secret_v1.cloudflared_token.metadata[0].namespace == "organizzolini"
    error_message = "cloudflared-token must live in the organizzolini namespace, where the chart reads it."
  }
}

run "the_shared_cluster_pulls_its_private_image_with_the_ghcr_pull_secret" {
  command = plan

  assert {
    condition     = kubernetes_secret_v1.image_pull.type == "kubernetes.io/dockerconfigjson" && kubernetes_secret_v1.image_pull.metadata[0].name == "ghcr-pull" && kubernetes_secret_v1.image_pull.metadata[0].namespace == "organizzolini"
    error_message = "The ghcr-pull Secret must be a dockerconfigjson in organizzolini, where the shared Postgres cluster reads it."
  }

  assert {
    condition     = contains(keys(jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths), "ghcr.io")
    error_message = "The ghcr-pull Secret must carry an auth for ghcr.io."
  }

  assert {
    condition     = jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].username == var.registry_username && jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].password == var.registry_token && base64decode(jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].auth) == "${var.registry_username}:${var.registry_token}"
    error_message = "The ghcr.io entry must carry the registry username and token, and its auth must be base64 of username:token."
  }
}

run "an_empty_registry_token_is_refused" {
  command = plan

  variables {
    registry_token = ""
  }

  expect_failures = [var.registry_token]
}

run "argo_cd_waits_on_child_health_and_root_app_follows_main" {
  command = plan

  assert {
    condition     = can(yamldecode(helm_release.argocd.values[0]).configs.cm["resource.customizations.health.argoproj.io_Application"])
    error_message = "The Application health customization must be present: the sync waves rely on it."
  }

  assert {
    condition     = yamldecode(helm_release.root_application.values[0]).projects.default.namespace == "argocd" && yamldecode(helm_release.root_application.values[0]).applications.root.project == "default"
    error_message = "Core mode has no server to create the default project, so the root release must declare it."
  }

  assert {
    condition     = yamldecode(helm_release.root_application.values[0]).applications.root.source.path == "infrastructure/helm/argocd" && yamldecode(helm_release.root_application.values[0]).applications.root.source.targetRevision == "main" && contains(yamldecode(helm_release.root_application.values[0]).applications.root.source.helm.valueFiles, "values/base.yaml")
    error_message = "The root app must read the argocd chart on main with values/base.yaml."
  }
}
