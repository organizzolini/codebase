# Temporary: forgets Argo CD and its root application in the old cluster, without destroying
# them. The follow-up pull request reverts this commit.
removed {
  from = helm_release.root_application

  lifecycle {
    destroy = false
  }
}

removed {
  from = helm_release.argocd

  lifecycle {
    destroy = false
  }
}
