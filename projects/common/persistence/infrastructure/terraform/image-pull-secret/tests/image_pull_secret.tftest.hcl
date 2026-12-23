mock_provider "kubernetes" {}

variables {
  namespace         = "organizzolini"
  registry_username = "mock-user"
  registry_token    = "mock-token"
}

run "the_pull_secret_is_a_dockerconfig_for_ghcr_in_the_namespace" {
  command = plan

  assert {
    condition     = kubernetes_secret_v1.image_pull.metadata[0].name == "ghcr-pull" && kubernetes_secret_v1.image_pull.metadata[0].namespace == "organizzolini"
    error_message = "The pull secret must be named ghcr-pull and live in the namespace it is given."
  }

  assert {
    condition     = kubernetes_secret_v1.image_pull.type == "kubernetes.io/dockerconfigjson" && contains(keys(jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths), "ghcr.io")
    error_message = "The pull secret must be a dockerconfigjson with an auth for ghcr.io."
  }

  assert {
    condition     = jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].username == var.registry_username && jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].password == var.registry_token && base64decode(jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths["ghcr.io"].auth) == "${var.registry_username}:${var.registry_token}"
    error_message = "The ghcr.io entry must carry the username and token it is given, and its auth must be base64 of username:token."
  }

  assert {
    condition     = output.name == "ghcr-pull"
    error_message = "The name output must be the Secret's name."
  }
}

run "an_empty_token_is_refused" {
  command = plan

  variables {
    registry_token = ""
  }

  expect_failures = [var.registry_token]
}
