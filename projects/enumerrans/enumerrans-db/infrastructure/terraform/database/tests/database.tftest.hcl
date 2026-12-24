mock_provider "kubernetes" {}

mock_provider "random" {}

variables {
  platform_namespace = "organizzolini"
  registry_username  = "mock-user"
  registry_token     = "mock-token"
}

run "serves_enumerrans_in_its_own_namespace" {
  command = plan

  assert {
    condition     = output.namespace == "enumerrans" && output.role == "enumerrans_username"
    error_message = "The database must run in the enumerrans namespace and serve the enumerrans_username role."
  }

  assert {
    condition     = output.reader_secret_name == "enumerrans-postgres-reader"
    error_message = "The read-only login must be the enumerrans-postgres-reader Secret."
  }
}
