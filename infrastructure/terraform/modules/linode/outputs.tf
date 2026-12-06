output "kubeconfig_base64" {
  description = "Base64-encoded kubeconfig of the LKE cluster."
  value       = linode_lke_cluster.organizzolini.kubeconfig
  sensitive   = true
}

output "cluster_ready_id" {
  description = "ID resolved only after the cluster API readiness wait succeeds."
  value       = terraform_data.cluster_ready.id
}

output "terraform_state_bucket" {
  description = "Label of the active Terraform state bucket."
  value       = linode_object_storage_bucket.terraform_state.label
}

output "terraform_state_endpoint" {
  description = "HTTPS S3 endpoint of the active Terraform state bucket."
  value       = "https://${linode_object_storage_bucket.terraform_state.s3_endpoint}"
}

output "terraform_state_access_key" {
  description = "Access key ID for the active Terraform state bucket."
  value       = linode_object_storage_key.terraform_state.access_key
  sensitive   = true
}

output "terraform_state_secret_key" {
  description = "Secret access key for the active Terraform state bucket."
  value       = linode_object_storage_key.terraform_state.secret_key
  sensitive   = true
}

output "nx_cache_bucket" {
  description = "Label of the shared Nx cache bucket."
  value       = linode_object_storage_bucket.nx_cache.label
}

output "nx_cache_endpoint" {
  description = "HTTPS S3 endpoint of the shared Nx cache bucket."
  value       = "https://${linode_object_storage_bucket.nx_cache.s3_endpoint}"
}

output "nx_cache_read_only_access_key_id" {
  description = "Read-only access key ID for the shared Nx cache bucket."
  value       = linode_object_storage_key.nx_cache_read_only.access_key
  sensitive   = true
}

output "nx_cache_read_only_secret_access_key" {
  description = "Read-only secret access key for the shared Nx cache bucket."
  value       = linode_object_storage_key.nx_cache_read_only.secret_key
  sensitive   = true
}

output "nx_cache_read_write_access_key_id" {
  description = "Read-write access key ID for the shared Nx cache bucket."
  value       = linode_object_storage_key.nx_cache_read_write.access_key
  sensitive   = true
}

output "nx_cache_read_write_secret_access_key" {
  description = "Read-write secret access key for the shared Nx cache bucket."
  value       = linode_object_storage_key.nx_cache_read_write.secret_key
  sensitive   = true
}

output "postgres_backups_bucket" {
  description = "Label of the Postgres backups Object Storage bucket."
  value       = module.postgres_backups.bucket
}

output "postgres_backups_access_key" {
  description = "Access key ID for the Postgres backups bucket."
  value       = module.postgres_backups.access_key
  sensitive   = true
}

output "postgres_backups_secret_key" {
  description = "Secret access key for the Postgres backups bucket."
  value       = module.postgres_backups.secret_key
  sensitive   = true
}
