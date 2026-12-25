mock_provider "kubernetes" {}

mock_provider "random" {}

variables {
  platform_namespace = "organizzolini"
  registry_username  = "mock-user"
  registry_token     = "mock-token"
}

run "serves_caelundas_in_its_own_namespace" {
  command = plan

  assert {
    condition     = output.namespace == "caelundas" && output.role == "caelundas_username"
    error_message = "The database must run in the caelundas namespace and serve the caelundas_username role."
  }

  assert {
    condition     = output.reader_secret_name == "caelundas-postgres-reader"
    error_message = "The read-only login must be the caelundas-postgres-reader Secret."
  }
}
