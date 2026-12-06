terraform {
  required_version = ">= 1.7"

  required_providers {
    linode = {
      source  = "linode/linode"
      version = "~> 4.8"
    }
  }
}

# ☸️ LKE Cluster

resource "linode_lke_cluster" "organizzolini" {
  label  = "organizzolini"
  region = var.region
  # Bump deliberately, with the Kubernetes version kubeconform and pluto check against
  # (the `kubeconform` and `pluto` targets of the integration project).
  k8s_version = "1.37"

  control_plane {
    high_availability = false
  }

  # No count: the autoscaler sets the initial size (its min), and a fixed count
  # would read every scale-up as drift.
  pool {
    type = var.node_type

    autoscaler {
      min = 1
      max = 2
    }
  }
}

# Writes the kubeconfig to a 0600 temp file and waits for the API. Every Kubernetes and
# Helm resource depends on it, so none reaches an API that is still starting.
resource "terraform_data" "cluster_ready" {
  triggers_replace = linode_lke_cluster.organizzolini.id

  # The kubeconfig goes through the environment, which keeps it out of the logged command.
  provisioner "local-exec" {
    environment = {
      KUBECONFIG_B64 = linode_lke_cluster.organizzolini.kubeconfig
    }

    command = <<-EOT
      set -eu
      # mktemp creates the file with mode 0600.
      kubeconfig="$(mktemp)"
      trap 'rm -f "$kubeconfig"' EXIT
      printf '%s' "$KUBECONFIG_B64" | base64 -d > "$kubeconfig"
      deadline=$(( $(date +%s) + 600 ))
      until KUBECONFIG="$kubeconfig" kubectl get --raw=/readyz >/dev/null 2>&1; do
        if [ "$(date +%s)" -ge "$deadline" ]; then
          echo "The cluster API did not answer within 10 minutes." >&2
          exit 1
        fi
        sleep 10
      done
    EOT
  }
}

# 🪣 Object Storage

# The original bucket that held the state, imported as it is configured.
# Destroying it would delete that state, so Terraform refuses to.
resource "linode_object_storage_bucket" "state" {
  label         = var.bucket_label
  region        = var.object_storage_region
  endpoint_type = "E3"
  acl           = "private"

  lifecycle {
    prevent_destroy = true
  }
}

# The access key the backend used before the move, imported by its numeric ID from
# `linode-cli object-storage keys-list`. Terraform cannot read its secret, which stays
# in the TERRAFORM_STATE_* secrets. Destroying it would lock the backend out of its
# state until it is retired by hand.
resource "linode_object_storage_key" "state" {
  label = var.bucket_label

  bucket_access {
    bucket_name = linode_object_storage_bucket.state.label
    region      = var.object_storage_region
    permissions = "read_write"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# The bucket the state lives in. Linode cannot rename a bucket, so the original `state`
# bucket stays in place until it is retired by hand. Destroying this one deletes the state.
resource "linode_object_storage_bucket" "terraform_state" {
  label         = var.terraform_state_bucket_label
  region        = var.object_storage_region
  endpoint_type = "E3"
  acl           = "private"

  lifecycle {
    prevent_destroy = true
  }
}

# The access key the backend authenticates with, and CI's TERRAFORM_STATE_* secrets hold.
resource "linode_object_storage_key" "terraform_state" {
  label = var.terraform_state_bucket_label

  bucket_access {
    bucket_name = linode_object_storage_bucket.terraform_state.label
    region      = var.object_storage_region
    permissions = "read_write"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# The key Terraform uses for the cache bucket. It cannot be scoped to that bucket, since
# a scoped key needs the bucket to exist. It reaches every bucket in the account, so it
# stays out of the root outputs and is never handed to CI.
resource "linode_object_storage_key" "nx_cache_provisioner" {
  label = "${var.nx_cache_bucket_label}-provisioner"
}

# The bucket behind the shared Nx cache: one object per task hash, under `nx/`.
# Entries are only a speed-up, so a lifecycle rule lets anything unused for
# thirty days go, and the bucket can be destroyed and refilled without loss.
resource "linode_object_storage_bucket" "nx_cache" {
  label         = var.nx_cache_bucket_label
  region        = var.object_storage_region
  endpoint_type = "E3"
  acl           = "private"

  # The provider sets a lifecycle rule through the bucket's own S3 API, so it
  # needs credentials the bucket cannot supply for itself.
  access_key = linode_object_storage_key.nx_cache_provisioner.access_key
  secret_key = linode_object_storage_key.nx_cache_provisioner.secret_key

  lifecycle_rule {
    id      = "expire-unused-cache-entries"
    enabled = true

    expiration {
      days = 30
    }
  }
}

# Two keys on that bucket, and the permission is what keeps a pull request out
# of what `main` reads: the cache server's own read-only flag can be edited by
# the pull request, but a read-only key cannot write whatever runs with it.
resource "linode_object_storage_key" "nx_cache_read_only" {
  label = "${var.nx_cache_bucket_label}-read-only"

  bucket_access {
    bucket_name = linode_object_storage_bucket.nx_cache.label
    region      = var.object_storage_region
    permissions = "read_only"
  }
}

# A read-only key for the developer machine that runs the local cache server,
# created by hand with `linode-cli object-storage keys-create` and imported by
# its numeric ID. Terraform cannot read its secret key, which lives only in
# ~/.config/codebase/nx-shared-cache-remote.env.
resource "linode_object_storage_key" "nx_cache_local_read_only" {
  label = "${var.nx_cache_bucket_label}-local-read-only"

  bucket_access {
    bucket_name = linode_object_storage_bucket.nx_cache.label
    region      = var.object_storage_region
    permissions = "read_only"
  }
}

resource "linode_object_storage_key" "nx_cache_read_write" {
  label = "${var.nx_cache_bucket_label}-read-write"

  bucket_access {
    bucket_name = linode_object_storage_bucket.nx_cache.label
    region      = var.object_storage_region
    permissions = "read_write"
  }
}

# The Postgres backups bucket and its key belong to the persistence project; this
# module instantiates them beside the other Linode Object Storage buckets.
module "postgres_backups" {
  source = "../../../../projects/common/persistence/infrastructure/terraform/postgres-backups-bucket"

  label  = var.postgres_backups_bucket_label
  region = var.object_storage_region
}
