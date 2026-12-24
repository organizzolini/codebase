<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **anti**: The half of `podAntiAffinity` that keeps the pods of one Deployment on different nodes when the pool has more than one, in `helm/kubernetes-deployment/templates/deployment.yaml`.
- **automount**: Whether Kubernetes mounts a service account's token into its pods, `automount_service_account_token`, turned off for `cluster-reader` in `terraform/modules/cluster-reader/main.tf`, since no pod runs as it.
- **cnpg**: CloudNativePG, as its API group and labels spell it, such as `cnpg.io/reload`, which has the operator apply a changed password Secret at once.
- **configmap**: Kubernetes object that holds non-secret text, here the dotenv file a job mounts for the CLI.
- **dimension**: Length of an embedding vector, here the 4096 native dimensions of the sempientor embedding model, which the pgvector column must match.
- **dockerconfig**: The `.dockerconfigjson` key and `kubernetes.io/dockerconfigjson` Secret type, the registry login Kubernetes pulls images with, written by `terraform/modules/database/modules/image-pull-secret`.
- **encryption**: Whether a node pool's local disks are encrypted; the provider replaces the pool when this differs from the live value.
- **grace**: The time Kubernetes gives a stopping pod before it kills it, `terminationGracePeriodSeconds` in `helm/kubernetes-deployment/templates/deployment.yaml`.
- **iad**:
- **ingress**: Tunnel rule list that maps a hostname and path to a service; the last rule answers 404.
- **issensitive**: Terraform function that reports whether a value is marked sensitive, used by tests to check that a kubeconfig output is.
- **me**:
- **newark**: Linode region `us-east`, the city of Newark in New Jersey, where the cluster runs; the object-storage buckets stay in Washington, DC. Set by the `region` default in the Terraform root's `variables.tf`.
- **nonsensitive**: Terraform function that unmarks a sensitive value, used only in tests so that an assertion may read a mock kubeconfig.
- **organizzolini**: GitHub organization and the `organizzolini.net` domain that this project's resources live under; every other glossary leaves the word to this one.
- **poddisruptionbudget**: Kubernetes object that limits how many pods of a Deployment a node drain may evict at once, in `helm/kubernetes-deployment/templates/poddisruptionbudget.yaml`.
- **regexall**: Terraform function that returns every match of a pattern, used by the `cluster-reader` tests to list the resources the module declares.
- **sempientor**: The application whose OpenRouter preset, guardrail, and key this Terraform root provisions, kept apart from the refresh-documentation job's.
- **strcontain**: Terraform function `strcontains`, used by the root tests to check that the reader's kubeconfig holds no administrator token.
- **surge**: The extra pod a rollout starts before it stops an old one, `maxSurge` in `helm/kubernetes-deployment/templates/deployment.yaml`.
- **termination**: The stopping of a pod, from its preStop sleep to its exit, bounded by `terminationGracePeriodSeconds` in `helm/kubernetes-deployment/templates/deployment.yaml`.
- **toset**: Terraform function that turns a list into a set, which `for_each` needs to call the shared `database` module once per deployed project, in `terraform/main.tf`, and which tests use to compare lists without order.
- **tostring**: Terraform function that converts a number to a string, so the embedding dimensions can be written to an Actions variable.
- **unhealthy**: Said of a pod that is not ready, which `unhealthyPodEvictionPolicy` lets a node drain evict, in `helm/kubernetes-deployment/templates/poddisruptionbudget.yaml`.
- **verb**: What a Kubernetes RBAC rule allows on a resource, such as `get` or `create`; `cluster-reader` holds only reads and the port-forward `create`.
- **visibility**: Repository setting that makes the GitHub repository public, set to public in the github root.

<!-- coinagerie:end -->
