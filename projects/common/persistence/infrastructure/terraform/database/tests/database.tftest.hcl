mock_provider "kubernetes" {}

mock_provider "random" {}

# A random password is only known after apply, so a fixed result lets the secrets be asserted in a plan.
override_resource {
  target          = random_password.postgres
  override_during = plan
  values = {
    result = "mock-password"
  }
}

variables {
  project            = "caelundas"
  platform_namespace = "organizzolini"
  registry_username  = "mock-user"
  registry_token     = "mock-token"
}

run "the_namespace_carries_the_project_name_and_the_pull_secret" {
  command = plan

  assert {
    condition     = kubernetes_namespace_v1.application.metadata[0].name == "caelundas" && output.namespace == "caelundas"
    error_message = "The Argo CD applications deploy into the project's name, so the namespace must carry it."
  }

  assert {
    condition     = module.image_pull_secret.namespace == "caelundas"
    error_message = "The pull secret must live in the project's namespace, where its pods can read it."
  }

  assert {
    condition     = kubernetes_default_service_account_v1.default.metadata[0].namespace == "caelundas" && one(kubernetes_default_service_account_v1.default.image_pull_secret).name == "ghcr-pull"
    error_message = "The namespace's default service account must carry the pull secret, so every pod in it pulls with it."
  }
}

run "both_secrets_carry_the_one_generated_password" {
  command = plan

  assert {
    condition     = kubernetes_secret_v1.platform.data["password"] == random_password.postgres.result && kubernetes_secret_v1.application.data["password"] == random_password.postgres.result
    error_message = "Both secrets must carry the generated password."
  }

  assert {
    condition     = kubernetes_secret_v1.platform.data["username"] == "caelundas_username" && kubernetes_secret_v1.application.data["username"] == "caelundas_username" && output.role == "caelundas_username"
    error_message = "The role is <project>_username in both secrets."
  }

  assert {
    condition     = kubernetes_secret_v1.platform.metadata[0].namespace == "organizzolini" && kubernetes_secret_v1.application.metadata[0].namespace == "caelundas"
    error_message = "Each secret must live in its namespace: the platform one as given, the other in the project's."
  }

  assert {
    condition     = kubernetes_secret_v1.platform.metadata[0].name == "caelundas-postgres" && kubernetes_secret_v1.application.metadata[0].name == "caelundas-postgres"
    error_message = "Both secrets must be named <project>-postgres, the name the charts read."
  }
}
