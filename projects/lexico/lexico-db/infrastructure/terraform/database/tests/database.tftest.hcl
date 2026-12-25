mock_provider "kubernetes" {}

mock_provider "random" {}

variables {
  platform_namespace = "organizzolini"
  registry_username  = "mock-user"
  registry_token     = "mock-token"
}

run "serves_lexico_in_its_own_namespace" {
  command = plan

  assert {
    condition     = output.namespace == "lexico" && output.role == "lexico_username"
    error_message = "The database must run in the lexico namespace and serve the lexico_username role."
  }

  assert {
    condition     = output.reader_secret_name == "lexico-postgres-reader"
    error_message = "The read-only login must be the lexico-postgres-reader Secret."
  }
}
