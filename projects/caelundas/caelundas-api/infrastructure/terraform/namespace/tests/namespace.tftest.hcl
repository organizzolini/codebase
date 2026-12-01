mock_provider "kubernetes" {}

variables {
  registry_username = "mock-user"
  registry_token    = "mock-token"
}

run "the_namespace_is_named_caelundas" {
  command = plan

  assert {
    condition     = kubernetes_namespace_v1.caelundas.metadata[0].name == "caelundas" && output.name == "caelundas"
    error_message = "The Argo CD applications deploy into caelundas, so the namespace must carry that name."
  }
}

run "pods_pull_private_images_with_the_registry_credential" {
  command = plan

  assert {
    condition     = kubernetes_secret_v1.image_pull.type == "kubernetes.io/dockerconfigjson" && kubernetes_secret_v1.image_pull.metadata[0].namespace == "caelundas" && contains(keys(jsondecode(kubernetes_secret_v1.image_pull.data[".dockerconfigjson"]).auths), "ghcr.io")
    error_message = "The pull secret must be a dockerconfigjson for ghcr.io in the caelundas namespace."
  }

  assert {
    condition     = one(kubernetes_default_service_account_v1.default.image_pull_secret).name == "ghcr-pull"
    error_message = "The default service account must carry the pull secret, so every pod in the namespace pulls with it."
  }
}

run "an_empty_token_is_refused" {
  command = plan

  variables {
    registry_token = ""
  }

  expect_failures = [var.registry_token]
}
