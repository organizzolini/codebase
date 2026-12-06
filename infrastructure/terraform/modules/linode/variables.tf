variable "region" {
  description = "Linode region of the LKE cluster."
  type        = string
}

variable "node_type" {
  description = "Linode plan of each node in the cluster pool."
  type        = string
}

variable "bucket_label" {
  description = "Label of the original Object Storage bucket that held Terraform state."
  type        = string
}

variable "object_storage_region" {
  description = "Region of every Object Storage bucket, as the Linode API names it."
  type        = string
}

variable "nx_cache_bucket_label" {
  description = "Label of the Object Storage bucket the shared Nx cache stores task outputs in."
  type        = string
}

variable "terraform_state_bucket_label" {
  description = "Label of the Object Storage bucket that holds the Terraform state."
  type        = string
}

variable "postgres_backups_bucket_label" {
  description = "Label of the Object Storage bucket CloudNativePG archives Postgres backups to."
  type        = string
}
