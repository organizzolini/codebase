output "kubeconfig" {
  description = "The cluster's decoded kubeconfig, for operators: terraform output -raw kubeconfig."
  value       = local.kubeconfig
  sensitive   = true
}

output "cluster_reader_kubeconfig" {
  description = "Kubeconfig of the read-only cluster-reader account: terraform output -raw cluster_reader_kubeconfig."
  value       = module.cluster_reader.kubeconfig
  sensitive   = true
}

output "terraform_state_bucket" {
  description = "Value for TERRAFORM_STATE_BUCKET once the state has moved."
  value       = module.linode.terraform_state_bucket
}

output "terraform_state_endpoint" {
  description = "Value for TERRAFORM_STATE_ENDPOINT once the state has moved."
  value       = module.linode.terraform_state_endpoint
}

output "terraform_state_access_key" {
  description = "Value for TERRAFORM_STATE_ACCESS_KEY_ID once the state has moved."
  value       = module.linode.terraform_state_access_key
  sensitive   = true
}

output "terraform_state_secret_key" {
  description = "Value for TERRAFORM_STATE_SECRET_ACCESS_KEY once the state has moved."
  value       = module.linode.terraform_state_secret_key
  sensitive   = true
}
