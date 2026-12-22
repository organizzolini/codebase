mock_provider "linode" {}

override_resource {
  target = terraform_data.cluster_ready
}

variables {
  region                        = "us-east"
  node_type                     = "g6-standard-4"
  object_storage_region         = "us-iad-2"
  nx_cache_bucket_label         = "organizzolini-nx-cache"
  terraform_state_bucket_label  = "organizzolini-terraform-state"
  postgres_backups_bucket_label = "organizzolini-postgres-backups"
}

run "the_pool_states_its_disk_encryption" {
  command = plan

  assert {
    condition     = [for pool in linode_lke_cluster.organizzolini.pool : pool.disk_encryption][0] == "disabled"
    error_message = "The node pool must state the live pool's disk encryption, or the provider replaces the pool."
  }
}

run "the_pool_is_a_shared_4_cpu_node_with_1_to_2_nodes" {
  command = plan

  assert {
    condition     = [for pool in linode_lke_cluster.organizzolini.pool : pool.type][0] == "g6-standard-4"
    error_message = "The node pool must be the shared g6-standard-4 (4 CPUs, 8 GB) plan."
  }

  assert {
    condition     = [for pool in linode_lke_cluster.organizzolini.pool : pool.autoscaler[0].min][0] == 1 && [for pool in linode_lke_cluster.organizzolini.pool : pool.autoscaler[0].max][0] == 2
    error_message = "The autoscaler must keep the pool between 1 and 2 nodes."
  }
}

run "the_cluster_is_in_newark_and_buckets_sit_in_us_iad_2" {
  command = plan

  assert {
    condition     = linode_lke_cluster.organizzolini.region == "us-east" && linode_lke_cluster.organizzolini.k8s_version == "1.37"
    error_message = "The LKE cluster must sit in Newark (us-east) on Kubernetes 1.37."
  }

  assert {
    condition     = linode_object_storage_bucket.terraform_state.label == "organizzolini-terraform-state" && linode_object_storage_bucket.terraform_state.region == "us-iad-2"
    error_message = "The state bucket must be organizzolini-terraform-state in us-iad-2."
  }

  assert {
    condition     = linode_object_storage_bucket.nx_cache.label == "organizzolini-nx-cache" && output.postgres_backups_bucket == "organizzolini-postgres-backups"
    error_message = "The Nx cache and Postgres backups buckets must carry their labels."
  }
}
