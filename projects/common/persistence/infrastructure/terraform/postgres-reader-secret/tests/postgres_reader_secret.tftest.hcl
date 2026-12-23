mock_provider "kubernetes" {}

mock_provider "random" {}

# A random password is only known after apply, so a fixed result lets the Secret be asserted in a plan.
override_resource {
  target          = random_password.reader
  override_during = plan
  values = {
    result = "mock-password"
  }
}

variables {
  namespace = "organizzolini"
}

run "the_secret_holds_the_login_where_the_chart_reads_it" {
  command = plan

  assert {
    condition     = kubernetes_secret_v1.reader.metadata[0].name == "postgres-reader" && kubernetes_secret_v1.reader.metadata[0].namespace == "organizzolini"
    error_message = "postgres-reader must live in the namespace it is given."
  }

  assert {
    condition     = kubernetes_secret_v1.reader.type == "kubernetes.io/basic-auth" && kubernetes_secret_v1.reader.data["username"] == "postgres_reader"
    error_message = "postgres-reader must be a basic-auth Secret for the postgres_reader role."
  }

  assert {
    condition     = kubernetes_secret_v1.reader.data["password"] == random_password.reader.result && random_password.reader.length == 32 && !random_password.reader.special
    error_message = "postgres-reader must carry a generated 32-character password without special characters."
  }

  assert {
    condition     = kubernetes_secret_v1.reader.metadata[0].labels["cnpg.io/reload"] == "true"
    error_message = "postgres-reader must be labeled for CloudNativePG to reload it."
  }

  assert {
    condition     = output.name == "postgres-reader"
    error_message = "The name output must be the Secret's name."
  }
}
