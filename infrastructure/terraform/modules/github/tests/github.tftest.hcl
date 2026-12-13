mock_provider "github" {}

variables {
  owner                                 = "organizzolini"
  repository                            = "codebase"
  github_token                          = "mock-token"
  openwiki_model_id                     = "@preset/refresh-documentation"
  sempientor_model_id                   = "@preset/sempientor"
  sempientor_openrouter_api_key         = "mock-sempientor-key"
  sempientor_embedding_model            = "nvidia/nemotron-3.5-embed-8b:free"
  sempientor_embedding_dimensions       = 4096
  nx_cache_bucket                       = "organizzolini-nx-cache"
  nx_cache_endpoint                     = "https://us-iad-18.linodeobjects.com"
  nx_cache_read_only_access_key_id      = "mock-ro-id"
  nx_cache_read_only_secret_access_key  = "mock-ro-secret"
  nx_cache_read_write_access_key_id     = "mock-rw-id"
  nx_cache_read_write_secret_access_key = "mock-rw-secret"
  kubeconfig                            = "clusters:\n  - cluster:\n      server: https://cluster.example.com\n"
}

run "configures_squash_only_repository_and_actions_variables" {
  command = plan

  assert {
    condition     = github_repository.codebase.allow_squash_merge == true && github_repository.codebase.allow_merge_commit == false && github_repository.codebase.allow_rebase_merge == false
    error_message = "The codebase repository must allow squash merges only."
  }

  assert {
    condition     = github_actions_variable.openwiki_model_id.value == "@preset/refresh-documentation" && github_actions_variable.nx_cache_bucket.value == "organizzolini-nx-cache"
    error_message = "The Actions variables must point at the OpenRouter preset and Nx cache bucket."
  }

  assert {
    condition     = github_actions_variable.sempientor_model_id.value == "@preset/sempientor" && github_actions_variable.sempientor_embedding_model.value == "nvidia/nemotron-3.5-embed-8b:free" && github_actions_variable.sempientor_embedding_dimensions.value == "4096"
    error_message = "The sempientor Actions variables must carry the preset, the embedding model, and its 4096 dimensions."
  }

  assert {
    condition     = github_actions_secret.sempientor_openrouter_api_key.secret_name == "SEMPIENTOR_OPENROUTER_API_KEY" && github_actions_secret.sempientor_openrouter_api_key.plaintext_value == "mock-sempientor-key"
    error_message = "The SEMPIENTOR_OPENROUTER_API_KEY Actions secret must hold the sempientor key."
  }

  assert {
    condition     = github_actions_secret.kubeconfig.secret_name == "KUBECONFIG" && yamldecode(github_actions_secret.kubeconfig.plaintext_value).clusters[0].cluster.server == "https://cluster.example.com"
    error_message = "The KUBECONFIG Actions secret must hold the cluster's decoded kubeconfig."
  }
}
