mock_provider "kubernetes" {}

mock_provider "random" {}

# A random password is only known after apply, so a fixed result lets the secrets be asserted in a plan.
override_resource {
  target          = random_password.caelundas_postgres
  override_during = plan
  values = {
    result = "mock-password"
  }
}

variables {
  platform_namespace = "organizzolini"
  registry_username  = "mock-user"
  registry_token     = "mock-token"
}

run "creates_the_caelundas_namespace_and_registry_pull_secret" {
  command = plan

  assert {
    condition     = kubernetes_namespace_v1.caelundas.metadata[0].name == "caelundas" && output.namespace == "caelundas"
    error_message = "The Argo CD applications deploy into caelundas, so the namespace must carry that name."
  }

  assert {
    condition     = kubernetes_secret_v1.image_pull.type == "kubernetes.io/dockerconfigjson" && kubernetes_secret_v1.image_pull.metadata[0].namespace == "caelundas" && contains(keys(jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths), "ghcr.io")
    error_message = "The pull secret must be a dockerconfigjson for ghcr.io in the caelundas namespace."
  }

  assert {
    condition     = one(kubernetes_default_service_account_v1.default.image_pull_secret).name == "ghcr-pull"
    error_message = "The default service account must carry the pull secret, so every pod in the namespace pulls with it."
  }
}

run "both_secrets_carry_the_one_generated_password" {
  command = plan

  assert {
    condition     = kubernetes_secret_v1.platform.data["password"] == random_password.caelundas_postgres.result && kubernetes_secret_v1.caelundas.data["password"] == random_password.caelundas_postgres.result
    error_message = "Both caelundas-postgres secrets must carry the generated password."
  }

  assert {
    condition     = kubernetes_secret_v1.platform.data["username"] == "caelundas_username" && kubernetes_secret_v1.caelundas.data["username"] == "caelundas_username" && output.role == "caelundas_username"
    error_message = "The role is caelundas_username in both secrets."
  }

  assert {
    condition     = kubernetes_secret_v1.platform.metadata[0].namespace == "organizzolini" && kubernetes_secret_v1.caelundas.metadata[0].namespace == "caelundas"
    error_message = "Each secret must live in its namespace: the platform one as given, the other in caelundas."
  }
}

run "an_empty_token_is_refused" {
  command = plan

  variables {
    registry_token = ""
  }

  expect_failures = [var.registry_token]
}
