output "preset_model_id" {
  description = "Model identifier (@preset/<slug>) ordered after the preset exists."
  value       = "@preset/${var.preset_slug}"
  depends_on  = [terraform_data.refresh_documentation_preset]
}

output "refresh_documentation_key_hash" {
  description = "Resolved hash of the refresh-documentation OpenRouter key."
  value       = local.refresh_documentation_key_hash
}

output "sempientor_preset_model_id" {
  description = "Model identifier (@preset/<slug>) for sempientor, ordered after its preset exists."
  value       = "@preset/${var.sempientor_preset_slug}"
  depends_on  = [terraform_data.sempientor_preset]
}

output "sempientor_api_key" {
  description = "Value of the sempientor OpenRouter key, written to the SEMPIENTOR_OPENROUTER_API_KEY Actions secret. Known only when the key is created."
  value       = openrouter_api_key.sempientor.key
  sensitive   = true
}
