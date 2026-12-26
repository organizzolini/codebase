# Infrastructure

**Kubernetes deployment tools and cloud infrastructure configuration for the codebase.**

> For detailed architecture, deployment patterns, Helm chart configuration, and troubleshooting, see [AGENTS.md](AGENTS.md).

## Contents

| Directory                                                                                 | Purpose                                                                                               |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [helm/kubernetes-job](helm/kubernetes-job)                                                | Helm chart for one-shot Jobs, such as the caelundas-cli ingestion                                     |
| [helm/kubernetes-deployment](helm/kubernetes-deployment)                                  | Reusable Helm chart for long-running services                                                         |
| [persistence postgres chart](../projects/common/persistence/infrastructure/helm/postgres) | Shared PostgreSQL on CloudNativePG, with PgBouncer and backups                                        |
| [helm/cloudflared](helm/cloudflared)                                                      | Cloudflare Tunnel connector, routed from Cloudflare                                                   |
| [helm/argocd](helm/argocd)                                                                | Argo CD app-of-apps tree, synced in waves, plus `batch-low`                                           |
| [terraform](terraform)                                                                    | The one Terraform root: cluster, Cloudflare, Argo CD, GitHub settings, OpenRouter, and Object Storage |

## Quick Start

### Deploy Application with Helm

`values/base.yaml` holds chart defaults, including a placeholder image (`my-application`), so override the image at deploy time.

```bash
helm upgrade --install <release-name> infrastructure/helm/kubernetes-job/ \
  --values infrastructure/helm/kubernetes-job/values/base.yaml \
  --set image.repository=<image> --set image.tag=<tag>

# Monitor the Job
kubectl get jobs -w

# Clean up
helm uninstall <release-name>
```

### Manage Terraform

The `infrastructure/terraform` root manages everything Terraform owns here, in one state, `organizzolini.tfstate`, kept in a Linode Object Storage bucket: the LKE cluster and what runs in it, Cloudflare, OpenRouter, the GitHub repository settings, and the Object Storage buckets. Export `TF_STATE_BUCKET`, `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `TF_VAR_openrouter_management_key`, `TF_VAR_github_token`, `TF_VAR_linode_token`, `TF_VAR_cloudflare_api_token`, `TF_VAR_cloudflare_account_id`, and `TF_VAR_cloudflare_zone_id`, then:

```bash
nx run infrastructure:terraform-format    # fmt -check, part of lint-code
nx run infrastructure:terraform-validate  # validate and unit-test the root and the project modules, no backend or credentials needed, part of lint-code
nx run infrastructure:terraform-plan      # writes plan.tfplan
nx run infrastructure:terraform-apply     # applies; CI does this on main
```

Continuous Integration plans a pull request that changes the root and comments the creates, updates, replaces, and deletes on it. Continuous Deployment applies a push to `main` that changes it. Both read the `TERRAFORM_STATE_BUCKET`, `TERRAFORM_STATE_ENDPOINT`, `TERRAFORM_STATE_ACCESS_KEY_ID`, `TERRAFORM_STATE_SECRET_ACCESS_KEY`, `OPENROUTER_MANAGEMENT_KEY`, `GH_TOKEN`, `LINODE_TOKEN`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_ZONE_ID` repository secrets. The management key also writes the preset, because OpenRouter rejects an inference key for that.

### The Cluster in the Terraform Root

The root also holds everything the cluster needs. Through `modules/linode`, `modules/cloudflare` and `modules/public-address` (each host through its web project's `infrastructure/terraform/address`), it creates the `organizzolini` LKE cluster (region `us-east`, Newark, one shared `g6-standard-4` pool (4 CPUs, 8 GB, about $48 a month per node) whose autoscaler is capped at one node, on the Kubernetes version hardcoded in `modules/linode/main.tf`; bump it by hand together with the version the `kubeconform` and `pluto` targets check against) and everything Cloudflare does for the public hosts `caelundas.organizzolini.net`, `enumerrans.organizzolini.net`, `lexico.organizzolini.net` and `meanderaw.organizzolini.net`. It imports the existing `organizzolini.net` zone, which it refuses to destroy, and manages no zone settings or other records. On each host its tunnel routes `/graphql` to the project's `<project>-api:80` (the Service port, which targets the API's development port) and everything else to its `<project>-web:80`, and a proxied CNAME points the host at the tunnel.

Inside the cluster (`modules/kubernetes`, and `modules/database` called once per deployed project, through its database project's `infrastructure/terraform/database`) it holds what must not live in git, or must exist before Argo CD. **It creates the `organizzolini`, `caelundas`, `enumerrans`, `meanderaw`, and `lexico` namespaces**, because the Argo CD applications do not set `CreateNamespace` for them. Through those and `modules/database/modules/image-pull-secret`, which both call, it attaches a `ghcr-pull` image-pull secret in `caelundas`, `enumerrans`, `meanderaw`, and `lexico`, writes another `ghcr-pull` into `organizzolini` for the Postgres cluster's extension image (not on a service account: the cluster names it in `imagePullSecrets`), generates the `caelundas_username` role's password and writes it as the `caelundas-postgres` secret in both `caelundas` and `organizzolini`, does the same for `enumerrans`, `meanderaw`, and `lexico`, generates each project's read-only login as the `<project>-postgres-reader` secret in `organizzolini` alone, writes `postgres-backups` and `cloudflared-token` there, installs the pinned `argo-cd` chart in the core profile (no API server, Dex, or notifications; zero ApplicationSet replicas, since the chart has no switch for that controller), and installs the `argocd-apps` chart with one `root` Application that follows `infrastructure/helm/argocd` on `main`. It also publishes the cluster's kubeconfig as the `KUBECONFIG` Actions secret.

To add a deployed project, follow [AGENTS.md](AGENTS.md): it gets a `database` folder in its `*-db` and, with a public host, an `address` folder in its `*-web`, which the root calls; a new project needs no `moved` block.

In CI the Cloudflare account and zone IDs come from the `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_ZONE_ID` repository secrets, next to `CLOUDFLARE_API_TOKEN`. The readiness wait runs `kubectl`, which must be on `PATH`.

**Known caveat**: the kubernetes and helm providers are configured from the cluster resource's kubeconfig in the same root. That suits one cluster and one maintainer, but the provider configuration is unknown at plan time until the cluster exists, so the first plan shows the cluster and its dependents, and replacing or destroying the cluster requires removing the Kubernetes and Helm resources from state, or destroying them first, since Terraform cannot configure the providers for a cluster that is going away.

The Cloudflare token needs these permissions, and nothing else (the tunnel and its configuration need the first, the zone import only reads the second, and the public hosts' CNAME records need the third):

- Account → Cloudflare Tunnel → Edit
- Zone → Zone → Read, on `organizzolini.net` only
- Zone → DNS → Edit, on `organizzolini.net` only

**Reaching the cluster**: on a Mac, `setup` (or `nx run installation:start:kubeconfig`) downloads the kubeconfig with `linode-cli` into the gitignored `.kube/config`, where the devcontainers and VS Code already look. Otherwise, the administrator's kubeconfig is the sensitive `kubeconfig` output. The `KUBECONFIG` Actions secret is write-only and serves the workflows, so an operator reads the output from state with the backend variables CI uses (`TF_STATE_BUCKET`, `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`):

```bash
nx run infrastructure:terraform-init
(cd infrastructure/terraform && umask 077 && terraform output -raw kubeconfig > ~/.kube/organizzolini.yaml)
export KUBECONFIG=~/.kube/organizzolini.yaml
kubectl get applications -n argocd   # every Application Synced and Healthy
```

### Read-Only Access for Agents

Cloud agents get the `cluster-reader` account, never the administrator's kubeconfig. It reads namespaced resources, pod logs, nodes, volumes and the operators' resources, forwards ports in `organizzolini`, `caelundas`, `enumerrans`, `meanderaw`, and `lexico`, and reads each project's `<project>-postgres-reader` Secret, by name. RBAC gives it no exec and no write to any Kubernetes object.

Each Secret holds that project's `<project>_reader` database login, for its production and staging databases alike. It may read only that project's schema, has no write grant on any table, and cannot read DuckLake tables. It gets its grants when the project's API or CLI next starts against a database. Never give it `pg_read_all_data` or DuckLake access: DuckDB reads server files.

**Port forwarding is wider than that.** Kubernetes cannot limit it by port, so the account reaches every port a pod in those five namespaces listens on, loopback included, and only the service behind a port guards it. The CloudNativePG instance manager serves `localhost:8010` without authentication, so the account can re-run an existing `Backup` and set the cluster's WAL archiving status condition.

After the apply, with the backend variables above exported and the root initialized (`nx run infrastructure:terraform-init`), print its kubeconfig as one base64 line, on macOS or Linux, and hand that to the agent's environment as a secret:

```bash
(cd infrastructure/terraform && terraform output -raw cluster_reader_kubeconfig | base64 | tr -d '\n')
```

Check what it may do with that kubeconfig (`pods/exec` as an argument would name a pod called `exec`, so ask with `--subresource`):

```bash
kubectl auth can-i get secret/caelundas-postgres-reader -n organizzolini  # yes
kubectl auth can-i get secret/caelundas-postgres -n organizzolini         # no
kubectl auth can-i get pods --subresource=exec -n organizzolini           # no
kubectl auth can-i create pods --subresource=exec -n organizzolini        # no
kubectl auth can-i delete deployments --all-namespaces                    # no
```

**Rotate the token** by replacing its Secret, which revokes the old token at once. It is an ordinary apply of the root, so export the variables [Manage Terraform](#manage-terraform) lists, and run it from an up-to-date `main`. Then extract the kubeconfig again and replace the agents' copy.

```bash
nx run infrastructure:terraform-init
(cd infrastructure/terraform && terraform apply -replace='module.cluster_reader.kubernetes_secret_v1.token')
```

A new token does not change the database passwords its holder has already read. After a leak, replace those too, one `-replace` per project, with the same variables exported:

```bash
(cd infrastructure/terraform && terraform apply \
  -replace='module.caelundas_database.module.database.random_password.reader' \
  -replace='module.enumerrans_database.module.database.random_password.reader' \
  -replace='module.meanderaw_database.module.database.random_password.reader' \
  -replace='module.lexico_database.module.database.random_password.reader')
```

### Merging the Stack

The application pull request (#2609) is stacked on the platform one (#2611), and the repository squash-merges, so merge in this order:

1. Merge the platform pull request. Confirm the Continuous Deployment `Infrastructure` leg applied, then that every Argo CD `Application` is `Synced` and `Healthy` (the command above).
2. Change the application pull request's base to `main`. GitHub does it when the platform branch is deleted on merge. Merge `main` into it: that is clean while the platform branch's last head is an ancestor of the application branch's head.
3. Merge the application pull request.

Owner prerequisites, all in one place:

- **Actions secrets**: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_ZONE_ID` (secrets, not variables).
- **`LINODE_TOKEN`**: Object Storage and Kubernetes read and write.
- **`GH_TOKEN`**: able to write Actions secrets.
- **`GHCR_PULL_TOKEN`**: a classic personal access token with only `read:packages`, owned by the login in `ghcr_pull_username` (default `JimmyPaolini`), who must be able to read every deployed application's package and `persistence`. The images stay private: Terraform turns the token into a `ghcr-pull` Secret in the `caelundas`, `enumerrans`, `meanderaw`, and `lexico` namespaces, attached to each one's default service account so every pod pulls with it, and into another in `organizzolini`, which the Postgres cluster names in its `imagePullSecrets`. GHCR takes only classic tokens for this. Plans fail on an empty token.

### Run Local Services

```bash
nx run persistence:postgres:up
nx run infrastructure:searxng:up
```

### Project Databases on an Existing Volume

The Compose `postgres` service, defined in the persistence project's `infrastructure/docker` folder, creates every database-backed project's
`<project>_username` role, `<project>_development` database, and `<project>`
schema from its `POSTGRES_PROJECTS` list, but only when the volume is empty.
To add a project to a volume that already holds data, add its name to the
list, recreate the container while keeping its volume, and run the same init
script for that project alone:

```bash
nx run persistence:postgres:up
docker exec -e POSTGRES_PROJECTS=<project> postgres sh /docker-entrypoint-initdb.d/databases.sh
```

For caelundas, the project that most recently joined the list:

```bash
docker exec -e POSTGRES_PROJECTS=caelundas postgres sh /docker-entrypoint-initdb.d/databases.sh
```

The script stops at a project that already exists, so name only the
projects the volume lacks. Never use `persistence:postgres:recreate` for this:
it deletes the volume and every row in it.

## Nx Targets

| Target               | Does                                                             |
| -------------------- | ---------------------------------------------------------------- |
| `searxng`            | `up`, `down`, `open` for the SearxNG metasearch service          |
| `terraform-init`     | Initialize the Terraform root against its Object Storage backend |
| `terraform-plan`     | Plan the Terraform root and write `plan.tfplan`                  |
| `terraform-apply`    | Apply the Terraform root                                         |
| `terraform-validate` | Validate the root, its child modules, and the project modules    |
| `compose-config`     | Validate the Docker Compose files                                |

The Helm and Terraform linters that read this project's files belong to other projects: `deployment:helm-lint`, `deployment:helm-render`, and `deployment:helm-test` (the `deployment` project's helm commands and chart tests), and `integration:kubeconform`, `integration:kube-linter`, `integration:pluto`, `integration:tflint`, and `integration:trivy-config` (the repository-wide CI linters and scanner, applied by the `name:integration` tag; `trivy-config` runs under `secure-code`, the others under `lint-code`). `terraform-validate` and `compose-config` also run in CI: `lint-code` depends on all of them, so the Lint leg of [continuous-integration.yml](../../.github/workflows/continuous-integration.yml) runs them. The linters `actionlint`, `hadolint` (every Dockerfile), and `zizmor` belong to the configuration project and run in the same leg. The linters come from the `installation` project's `software` command (kubeconform, kube-linter, pluto, and hadolint through its `infrastructure` group, actionlint through `configuration`, the Go ones built with `go install` from a pinned tag, hadolint from its pinned release), setup-tflint, and the uv lockfile (zizmor), through the `infrastructure` and `configuration` inputs of the setup-codebase action and the devcontainer. They need `helm` and `docker compose` (`deployment:helm-test` installs the pinned helm-unittest plugin on first run); `compose-config` creates a missing root `.env` from `.env.default` and never overwrites an existing one.

## Documentation

- **[AGENTS.md](AGENTS.md)**: Complete infrastructure architecture, Helm chart config, Terraform setup, troubleshooting
- **[caelundas AGENTS.md](../caelundas/caelundas-cli/AGENTS.md)**: Application deployment example
- **[Main AGENTS.md](../../AGENTS.md)**: Codebase architecture and Nx workflows

`main.tf` and `modules/github` import the repository's settings (merge methods, features, secret scanning, Dependabot security updates) and its `main` ruleset, and set the `OPENWIKI_MODEL_ID` Actions variable to the OpenRouter preset (`@preset/refresh-documentation`) that `modules/openrouter` writes. `modules/openrouter` also provisions sempientor's own guardrail, key, and preset (`@preset/sempientor`), and sets the `SEMPIENTOR_MODEL_ID` Actions variable to it, and the `SEMPIENTOR_OPENROUTER_API_KEY` Actions secret to the value of that Terraform-created key. The sempientor guardrail allows the free embedding model `nvidia/nemotron-3.5-embed-8b:free`, which returns 4096 native dimensions, recorded as `SEMPIENTOR_EMBEDDING_MODEL` and `SEMPIENTOR_EMBEDDING_DIMENSIONS`. Free models get 20 requests a minute and 1,000 a day once $10 of credit is bought, and the daily count is per key, so sempientor's key is separate. After the first apply, confirm the embedding route with a live `POST /api/v1/embeddings` call: a model missing from the allowlist answers 404 `model-ignored-by-guardrail`. It needs `TF_VAR_github_token`. CI reads the `GH_TOKEN` repository secret, which needs Administration, Variables and Secrets write on this repository, because `GITHUB_TOKEN` cannot be granted any of them. Because the provider cannot express the ruleset's `code_quality` rule or its unattributed-changes approval, `terraform_data.main_ruleset_unsupported_rules` patches both back through the GitHub REST API whenever the ruleset updates. Terraform cannot read the value of the imported "Default key", so `OPENROUTER_API_KEY` stays a hand-set secret.

`modules/linode` manages the LKE cluster, its readiness wait, the Terraform state bucket (`organizzolini-terraform-state`) and its access key, and the shared Nx cache bucket (`organizzolini-nx-cache`) and its keys. `modules/linode` also instantiates the persistence project's `postgres-backups-bucket` module, which creates the Postgres backups bucket (`organizzolini-postgres-backups`, region `us-iad-2`, private) and a key that reads and writes only that bucket, which CloudNativePG archives to. That bucket has no lifecycle rule, since Barman's retention deletes old backups, and it refuses to destroy. It needs `TF_VAR_linode_token`; CI reads the `LINODE_TOKEN` repository secret, a Linode API token with Object Storage and Kubernetes read and write.
