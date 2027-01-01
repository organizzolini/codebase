terraform {
  required_version = ">= 1.7"

  # State lives in a Linode Object Storage bucket (S3 API). The bucket, endpoint, and
  # credentials come from `-backend-config` and AWS_* variables, and Linode lacks the
  # AWS account, region, and checksum calls. No state lock: CI serializes applies. This
  # root manages that bucket, which it never destroys.
  backend "s3" {
    key    = "organizzolini.tfstate"
    region = "us-east-1"

    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }

  required_providers {
    linode = {
      source  = "linode/linode"
      version = "~> 4.8"
    }
    # Pinned exactly: a v5 minor can rename attributes, and the tunnel config depends on them.
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "3.6.0"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "3.3.0"
    }
    github = {
      source  = "integrations/github"
      version = "~> 6.0"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.1"
    }
    openrouter = {
      source  = "OpenRouterTeam/openrouter"
      version = "~> 0.3"
    }
  }
}

# The token needs Object Storage and Kubernetes read and write: with no access key given,
# the provider mints a temporary one to read and manage the buckets.
provider "linode" {
  token = var.linode_token
}

provider "cloudflare" {
  api_token = var.cloudflare_api_token
}

# GITHUB_TOKEN cannot write Actions variables or secrets, so this needs a fine-grained
# token or GitHub App token with Administration, Variables and Secrets write on the
# repository.
provider "github" {
  owner = var.owner
  token = var.github_token
}

# The kubernetes and helm providers are configured from the cluster this root
# creates, so the first plan shows only the cluster, and replacing it needs the
# Kubernetes and Helm resources gone from state first (see the README).
locals {
  kubeconfig = base64decode(module.linode.kubeconfig_base64)
  cluster    = yamldecode(local.kubeconfig)
  server     = local.cluster.clusters[0].cluster.server
  token      = local.cluster.users[0].user.token
  ca         = base64decode(local.cluster.clusters[0].cluster["certificate-authority-data"])
}

provider "kubernetes" {
  host                   = local.server
  token                  = local.token
  cluster_ca_certificate = local.ca
}

provider "helm" {
  kubernetes = {
    host                   = local.server
    token                  = local.token
    cluster_ca_certificate = local.ca
  }
}

# The Management key administers OpenRouter and cannot spend credits. It is
# created by hand; everything in modules/openrouter is managed from it.
provider "openrouter" {
  api_key = var.openrouter_management_key
}

# 🟢 Linode

import {
  to = module.linode.linode_object_storage_key.nx_cache_local_read_only
  id = "7834416"
}

module "linode" {
  source = "./modules/linode"

  region                        = var.region
  node_type                     = var.node_type
  object_storage_region         = var.object_storage_region
  nx_cache_bucket_label         = var.nx_cache_bucket_label
  terraform_state_bucket_label  = var.terraform_state_bucket_label
  postgres_backups_bucket_label = var.postgres_backups_bucket_label
}

# ☁️ Cloudflare

import {
  to = module.cloudflare.cloudflare_zone.organizzolini_net
  id = var.cloudflare_zone_id
}

module "cloudflare" {
  source = "./modules/cloudflare"

  account_id = var.cloudflare_account_id
  # The tunnel matches the first rule that fits, and each project's rules name only its own host.
  ingress_rules = concat(
    module.caelundas_address.ingress_rules,
    module.enumerrans_address.ingress_rules,
    module.lexico_address.ingress_rules,
    module.meanderaw_address.ingress_rules,
  )
}

module "caelundas_address" {
  source = "../../projects/caelundas/caelundas-web/infrastructure/terraform/address"

  # The folder names its provider, so the root has to pass it.
  providers = {
    cloudflare = cloudflare
  }

  zone_id   = var.cloudflare_zone_id
  tunnel_id = module.cloudflare.tunnel_id
}

module "enumerrans_address" {
  source = "../../projects/enumerrans/enumerrans-web/infrastructure/terraform/address"

  # The folder names its provider, so the root has to pass it.
  providers = {
    cloudflare = cloudflare
  }

  zone_id   = var.cloudflare_zone_id
  tunnel_id = module.cloudflare.tunnel_id
}

module "lexico_address" {
  source = "../../projects/lexico/lexico-web/infrastructure/terraform/address"

  # The folder names its provider, so the root has to pass it.
  providers = {
    cloudflare = cloudflare
  }

  zone_id   = var.cloudflare_zone_id
  tunnel_id = module.cloudflare.tunnel_id
}

module "meanderaw_address" {
  source = "../../projects/meanderaw/meanderaw-web/infrastructure/terraform/address"

  # The folder names its provider, so the root has to pass it.
  providers = {
    cloudflare = cloudflare
  }

  zone_id   = var.cloudflare_zone_id
  tunnel_id = module.cloudflare.tunnel_id
}

# 🤖 OpenRouter

import {
  to = module.openrouter.openrouter_workspace.codebase
  id = var.workspace_id
}

import {
  to = module.openrouter.openrouter_api_key.affirmancy
  id = module.openrouter.affirmancy_key_hash
}

module "openrouter" {
  source = "./modules/openrouter"

  management_key                       = var.openrouter_management_key
  workspace_id                         = var.workspace_id
  affirmancy_key_name                  = var.affirmancy_key_name
  affirmancy_key_hash                  = var.affirmancy_key_hash
  affirmancy_guardrail_allowed_models  = var.affirmancy_guardrail_allowed_models
  affirmancy_guardrail_non_free_models = var.affirmancy_guardrail_non_free_models
  affirmancy_limit_usd                 = var.affirmancy_limit_usd
  sempientor_models                    = var.sempientor_models
  sempientor_guardrail_allowed_models  = var.sempientor_guardrail_allowed_models
  sempientor_limit_usd                 = var.sempientor_limit_usd
  sempientor_preset_slug               = var.sempientor_preset_slug
}

# 🐙 GitHub

import {
  to = module.github.github_repository.codebase
  id = var.repository
}

import {
  to = module.github.github_repository_dependabot_security_updates.codebase
  id = var.repository
}

import {
  to = module.github.github_repository_vulnerability_alerts.codebase
  id = var.repository
}

import {
  to = module.github.github_repository_ruleset.main
  id = "${var.repository}:12030459"
}

module "github" {
  source = "./modules/github"

  owner                                 = var.owner
  repository                            = var.repository
  github_token                          = var.github_token
  sempientor_model_id                   = module.openrouter.sempientor_preset_model_id
  sempientor_openrouter_api_key         = module.openrouter.sempientor_api_key
  sempientor_embedding_model            = var.sempientor_embedding_model
  sempientor_embedding_dimensions       = var.sempientor_embedding_dimensions
  nx_cache_bucket                       = module.linode.nx_cache_bucket
  nx_cache_endpoint                     = module.linode.nx_cache_endpoint
  nx_cache_read_only_access_key_id      = module.linode.nx_cache_read_only_access_key_id
  nx_cache_read_only_secret_access_key  = module.linode.nx_cache_read_only_secret_access_key
  nx_cache_read_write_access_key_id     = module.linode.nx_cache_read_write_access_key_id
  nx_cache_read_write_secret_access_key = module.linode.nx_cache_read_write_secret_access_key
  kubeconfig                            = local.kubeconfig
}

# ☸️ Kubernetes Platform

module "kubernetes" {
  source = "./modules/kubernetes"

  postgres_backups_access_key = module.linode.postgres_backups_access_key
  postgres_backups_secret_key = module.linode.postgres_backups_secret_key
  registry_username           = var.ghcr_pull_username
  registry_token              = var.ghcr_pull_token
  tunnel_token                = module.cloudflare.tunnel_token

  depends_on = [module.linode.cluster_ready_id]
}

# 🔎 Read-only Access

module "cluster_reader" {
  source = "./modules/cluster-reader"

  namespace = module.kubernetes.platform_namespace
  port_forward_namespaces = [
    module.kubernetes.platform_namespace,
    module.caelundas_database.namespace,
    module.enumerrans_database.namespace,
    module.meanderaw_database.namespace,
    module.lexico_database.namespace,
  ]
  postgres_reader_secret_names = [
    module.caelundas_database.reader_secret_name,
    module.enumerrans_database.reader_secret_name,
    module.meanderaw_database.reader_secret_name,
    module.lexico_database.reader_secret_name,
  ]
  server                     = local.server
  certificate_authority_data = base64encode(local.ca)

  # The ClusterRole references nothing that waits for the cluster.
  depends_on = [module.linode.cluster_ready_id]
}

# 🚀 Applications

# Every database is the shared module, so each is set up the same way.
module "caelundas_database" {
  source = "../../projects/caelundas/caelundas-db/infrastructure/terraform/database"

  platform_namespace = module.kubernetes.platform_namespace
  registry_username  = var.ghcr_pull_username
  registry_token     = var.ghcr_pull_token
}

# The key the API signs push notifications with.
module "caelundas_push_key" {
  source = "../../projects/caelundas/caelundas-api/infrastructure/terraform/push-key"

  namespace = module.caelundas_database.namespace
}

module "enumerrans_database" {
  source = "../../projects/enumerrans/enumerrans-db/infrastructure/terraform/database"

  platform_namespace = module.kubernetes.platform_namespace
  registry_username  = var.ghcr_pull_username
  registry_token     = var.ghcr_pull_token
}

module "meanderaw_database" {
  source = "../../projects/meanderaw/meanderaw-db/infrastructure/terraform/database"

  platform_namespace = module.kubernetes.platform_namespace
  registry_username  = var.ghcr_pull_username
  registry_token     = var.ghcr_pull_token
}

module "lexico_database" {
  source = "../../projects/lexico/lexico-db/infrastructure/terraform/database"

  platform_namespace = module.kubernetes.platform_namespace
  registry_username  = var.ghcr_pull_username
  registry_token     = var.ghcr_pull_token
}
