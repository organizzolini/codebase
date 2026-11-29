# Temporary: forgets what the Caelundas modules created in the old cluster, without destroying
# it. The follow-up pull request reverts this commit.
removed {
  from = module.caelundas_namespace

  lifecycle {
    destroy = false
  }
}

removed {
  from = module.caelundas_database

  lifecycle {
    destroy = false
  }
}
