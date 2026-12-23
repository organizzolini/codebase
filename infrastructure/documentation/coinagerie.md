<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **anti**: The half of `podAntiAffinity` that keeps the pods of one Deployment on different nodes when the pool has more than one, in `helm/kubernetes-deployment/templates/deployment.yaml`.
- **configmap**: Kubernetes object that holds non-secret text, here the dotenv file a job mounts for the CLI.
- **dimension**: Length of an embedding vector, here the 4096 native dimensions of the sempientor embedding model, which the pgvector column must match.
- **encryption**: Whether a node pool's local disks are encrypted; the provider replaces the pool when this differs from the live value.
- **grace**: The time Kubernetes gives a stopping pod before it kills it, `terminationGracePeriodSeconds` in `helm/kubernetes-deployment/templates/deployment.yaml`.
- **iad**:
- **ingress**: Tunnel rule list that maps a hostname and path to a service; the last rule answers 404.
- **me**:
- **newark**: Linode region `us-east`, the city of Newark in New Jersey, where the cluster runs; the object-storage buckets stay in Washington, DC. Set by the `region` default in the Terraform root's `variables.tf`.
- **organizzolini**: GitHub organization and the `organizzolini.net` domain that this project's resources live under; every other glossary leaves the word to this one.
- **poddisruptionbudget**: Kubernetes object that limits how many pods of a Deployment a node drain may evict at once, in `helm/kubernetes-deployment/templates/poddisruptionbudget.yaml`.
- **sempientor**: The application whose OpenRouter preset, guardrail, and key this Terraform root provisions, kept apart from the refresh-documentation job's.
- **surge**: The extra pod a rollout starts before it stops an old one, `maxSurge` in `helm/kubernetes-deployment/templates/deployment.yaml`.
- **termination**: The stopping of a pod, from its preStop sleep to its exit, bounded by `terminationGracePeriodSeconds` in `helm/kubernetes-deployment/templates/deployment.yaml`.
- **toset**: Terraform function that turns a list into a set, which `for_each` needs to call the shared `database` module once per deployed project, in `terraform/main.tf`.
- **tostring**: Terraform function that converts a number to a string, so the embedding dimensions can be written to an Actions variable.
- **unhealthy**: Said of a pod that is not ready, which `unhealthyPodEvictionPolicy` lets a node drain evict, in `helm/kubernetes-deployment/templates/poddisruptionbudget.yaml`.
- **visibility**: Repository setting that makes the GitHub repository public, set to public in the github root.

<!-- coinagerie:end -->
