# Temporary: forgets the platform secrets of the old cluster, without destroying them. The
# follow-up pull request reverts this commit.
removed {
  from = module.postgres_backups_secret

  lifecycle {
    destroy = false
  }
}
