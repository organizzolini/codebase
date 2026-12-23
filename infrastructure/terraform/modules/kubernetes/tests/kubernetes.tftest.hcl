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

  assert {
    condition     = output.pull_secret_name == "ghcr-pull"
    error_message = "The Postgres cluster's extension image pull Secret must be ghcr-pull in organizzolini."
  }

  assert {
    condition     = output.postgres_reader_secret_name == "postgres-reader"
    error_message = "The Postgres cluster's read-only login must be in the postgres-reader Secret."
  }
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
