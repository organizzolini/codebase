# Temporary: forgets the platform namespace without destroying it, so the cluster can be
# replaced in a new region. The follow-up pull request reverts this commit.
removed {
  from = kubernetes_namespace_v1.organizzolini

  lifecycle {
    destroy = false
  }
}
