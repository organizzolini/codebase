mock_provider "kubernetes" {}

mock_provider "random" {}

# A random password is only known after apply, so a fixed result lets the secrets be asserted in a plan.
override_resource {
  target          = random_password.enumerunt_postgres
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

run "creates_the_enumerunt_namespace_and_registry_pull_secret" {
  command = plan

  assert {
    condition     = kubernetes_namespace_v1.enumerunt.metadata[0].name == "enumerunt" && output.namespace == "enumerunt"
    error_message = "The Argo CD applications deploy into enumerunt, so the namespace must carry that name."
  }

  assert {
    condition     = kubernetes_secret_v1.image_pull.type == "kubernetes.io/dockerconfigjson" && kubernetes_secret_v1.image_pull.metadata[0].namespace == "enumerunt" && contains(keys(jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths), "ghcr.io")
    error_message = "The pull secret must be a dockerconfigjson for ghcr.io in the enumerunt namespace."
  }

  assert {
    condition     = jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].username == var.registry_username && jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].password == var.registry_token && base64decode(jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].auth) == "${var.registry_username}:${var.registry_token}"
    error_message = "The ghcr.io entry must carry the registry username and token, and its auth must be base64 of username:token."
  }

  assert {
    condition     = one(kubernetes_default_service_account_v1.default.image_pull_secret).name == "ghcr-pull"
    error_message = "The default service account must carry the pull secret, so every pod in the namespace pulls with it."
  }
}

run "both_secrets_carry_the_one_generated_password" {
  command = plan

  assert {
    condition     = kubernetes_secret_v1.platform.data["password"] == random_password.enumerunt_postgres.result && kubernetes_secret_v1.enumerunt.data["password"] == random_password.enumerunt_postgres.result
    error_message = "Both enumerunt-postgres secrets must carry the generated password."
  }

  assert {
    condition     = kubernetes_secret_v1.platform.data["username"] == "enumerunt_username" && kubernetes_secret_v1.enumerunt.data["username"] == "enumerunt_username" && output.role == "enumerunt_username"
    error_message = "The role is enumerunt_username in both secrets."
  }

  assert {
    condition     = kubernetes_secret_v1.platform.metadata[0].namespace == "organizzolini" && kubernetes_secret_v1.enumerunt.metadata[0].namespace == "enumerunt"
    error_message = "Each secret must live in its namespace: the platform one as given, the other in enumerunt."
  }

  assert {
    condition     = kubernetes_secret_v1.platform.metadata[0].name == "enumerunt-postgres" && kubernetes_secret_v1.enumerunt.metadata[0].name == "enumerunt-postgres"
    error_message = "Both secrets must be named enumerunt-postgres, the name the charts read."
  }
}

run "an_empty_token_is_refused" {
  command = plan

  variables {
    registry_token = ""
  }

  expect_failures = [var.registry_token]
}
