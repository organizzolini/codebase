mock_provider "kubernetes" {}

mock_provider "random" {}

variables {
  platform_namespace = "organizzolini"
  registry_username  = "mock-user"
  registry_token     = "mock-token"
}

run "serves_meanderaw_in_its_own_namespace" {
  command = plan

  assert {
    condition     = output.namespace == "meanderaw" && output.role == "meanderaw_username"
    error_message = "The database must run in the meanderaw namespace and serve the meanderaw_username role."
  }

  assert {
    condition     = output.reader_secret_name == "meanderaw-postgres-reader"
    error_message = "The read-only login must be the meanderaw-postgres-reader Secret."
  }
}
