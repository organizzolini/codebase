mock_provider "kubernetes" {}

# No mock: the key is made in memory, which shows that it is one the API can sign with.
provider "tls" {}

variables {
  namespace = "caelundas"
}

run "gives_the_api_a_p256_key" {
  command = apply

  assert {
    condition     = output.secret_name == "caelundas-push" && kubernetes_secret_v1.push.metadata[0].namespace == "caelundas"
    error_message = "The key must be the caelundas-push Secret, in the namespace the API runs in."
  }

  assert {
    condition     = tls_private_key.push.ecdsa_curve == "P256" && startswith(kubernetes_secret_v1.push.data["private-key"], "-----BEGIN PRIVATE KEY-----")
    error_message = "Push services take only a P-256 key, which the API reads as PKCS 8."
  }
}
