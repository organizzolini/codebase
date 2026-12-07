output "preset_model_id" {
  description = "Model identifier (@preset/<slug>) ordered after the preset exists."
  value       = "@preset/${var.preset_slug}"
  depends_on  = [terraform_data.refresh_documentation_preset]
}

output "refresh_documentation_key_hash" {
  description = "Resolved hash of the refresh-documentation OpenRouter key."
  value       = local.refresh_documentation_key_hash
}
