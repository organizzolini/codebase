output "nx_cache_bucket_variable" {
  description = "Value written to the NX_CACHE_BUCKET Actions variable."
  value       = github_actions_variable.nx_cache_bucket.value
}

output "openwiki_model_id_variable" {
  description = "Value written to the OPENWIKI_MODEL_ID Actions variable."
  value       = github_actions_variable.openwiki_model_id.value
}

output "sempientor_model_id_variable" {
  description = "Value written to the SEMPIENTOR_MODEL_ID Actions variable."
  value       = github_actions_variable.sempientor_model_id.value
}

output "sempientor_openrouter_api_key_secret_name" {
  description = "Name of the Actions secret holding the sempientor OpenRouter key."
  value       = github_actions_secret.sempientor_openrouter_api_key.secret_name
}

output "kubeconfig_secret_name" {
  description = "Name of the Actions secret holding the cluster kubeconfig."
  value       = github_actions_secret.kubeconfig.secret_name
}

output "kubeconfig_secret_value" {
  description = "Plaintext kubeconfig written to the KUBECONFIG Actions secret."
  value       = github_actions_secret.kubeconfig.plaintext_value
  sensitive   = true
}
