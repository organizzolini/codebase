# Infrastructure: Kubernetes & Cloud Deployment

## Quick Start

**Purpose**: Helm charts and Terraform for Kubernetes infrastructure

### Helm (Batch Jobs)

```bash
helm upgrade --install <release-name> infrastructure/helm/kubernetes-job/ \
  --values infrastructure/helm/kubernetes-job/values/base.yaml
```

### Terraform

```bash
nx run infrastructure:terraform-init
nx run infrastructure:terraform-plan
nx run infrastructure:terraform-apply
```

## Architecture Overview

### Directory Structure

```text
infrastructure/
├── helm/
│   ├── argocd/ # Argo CD app-of-apps tree and the batch-low PriorityClass
│   ├── cloudflared/         # Cloudflare Tunnel connector, routing held in Cloudflare
│   ├── kubernetes-deployment/  # Reusable chart for long-running services
│   ├── kubernetes-job/      # Reusable chart for K8s Jobs
│   └── postgres/            # Shared PostgreSQL as CloudNativePG resources
└── terraform/               # The one root, one state (organizzolini.tfstate)
    ├── main.tf              # Backend, exact provider pins, and kubeconfig provider wiring
    ├── kubernetes.tf        # Platform namespace and cluster Secrets (postgres-backups, cloudflared-token)
    ├── argocd.tf            # Argo CD core and the root Application
    ├── applications.tf      # Deployed application namespaces and database module calls
    ├── integrations.tf      # Linode, Cloudflare, OpenRouter, and GitHub module calls, imports, and state moves
    ├── outputs.tf           # Root outputs
    ├── variables.tf         # Root variables
    ├── modules/             # Reusable and provider child modules instantiated by the root
    │   ├── cloudflare/      # Zone, Cloudflare Tunnel, routing, and DNS record
    │   ├── github/          # Repository settings, main ruleset, Actions variables and secrets, KUBECONFIG
    │   ├── linode/          # LKE cluster, readiness wait, and Object Storage buckets and keys
    │   ├── namespace/       # Shared application namespace and GHCR pull secret module
    │   └── openrouter/      # OpenRouter workspace, key, guardrail, and preset
    ├── tests/               # Mock-provider unit tests
    └── values/
        └── argocd.yaml      # Helm values for the Argo CD core release
```

### kubernetes-deployment Chart

**Purpose**: Deploy long-running services as a Deployment and Service. The application migrates its own database at startup, under a Postgres advisory lock, so replicas starting together migrate one at a time and the chart has no hook.

- `image.tag: ""` (default) renders nothing, so Argo CD reports the app Synced/Healthy before the first release. The release commit sets the tag to the project's own version, from its `package.json`.
- The Deployment exposes `containerPort` (8080 for every application) as `http`, and a `probes` port when liveness probes use another port (Lightship uses 9000).
- The Deployment pods and the Service selector both carry `app.kubernetes.io/component: server`.

Each application owns its values: `projects/caelundas/caelundas-api/infrastructure/helm-values.yaml` and `projects/caelundas/caelundas-web/infrastructure/helm-values.yaml` layer over this chart's `values/base.yaml`, next to the application's `docker-compose.yml`.

### kubernetes-job Chart

**Purpose**: Run one container image to completion as a Job: today only the caelundas-cli ingestion, which writes to Postgres and leaves nothing on disk. Use a Deployment for anything that serves requests continuously.

The chart is the smallest correct Job: the image (`image.tag` is required, so an empty tag fails the render with `image.tag is required (no release of <repository> yet)` instead of pulling `repository:`), `args`, `env`, `resources`, `backoffLimit`, `ttlSecondsAfterFinished`, and an optional `priorityClassName`. The pod runs as uid 10001 under the `RuntimeDefault` seccomp profile with a read-only root filesystem, no privilege escalation and all capabilities dropped, with an `emptyDir` at `/tmp`. `envFile` and `envFileMountPath` hold the text of a dotenv file (`--set-file envFile=my.env`) and where it appears: `configmap.yaml` renders the ConfigMap `<fullname>-env`, and the Job mounts it read-only at the path through `subPath`. A ConfigMap is not private, so it is never for secrets: a password stays a Secret reference in `env`. `envFile` without a mount path fails the render.

`projects/caelundas/caelundas-cli/infrastructure/helm-values.yaml` layers over `values/base.yaml` for the ingestion Job: `batch-low` priority, `args: [main.js, caelundas]` (the image runs `node`), the staging Postgres environment, and `envFileMountPath: /app/configuration/.env`, the file the CLI's `ConfigModule` reads relative to its working directory.

**Chart tests**: `tests/*_test.yaml` holds helm-unittest suites, run by `nx run deployment:helm-test` over every chart that has a `tests/` folder.

**Terraform root**: `infrastructure/terraform` is the one root for all of this repository's infrastructure, in one state (`organizzolini.tfstate`); it replaces the former `openrouter`, `github`, `linode`, and `organizzolini` roots, so no root reads another's state and there is no apply order to keep. `integrations.tf` (calling `modules/linode`, `modules/cloudflare`, `modules/openrouter`, and `modules/github`) holds the external cloud and SaaS resources, while `kubernetes.tf`, `argocd.tf`, and `applications.tf` hold the in-cluster resources. What it holds and how to run it are in the [README](README.md#the-cluster-in-the-terraform-root), and Key Files below maps each file. Its conventions:

- **Central root composes; root-owned child modules live under `terraform/modules/`, and bespoke project modules live in the project they serve.** The root calls nested modules under `infrastructure/terraform/modules/<module>/` (`namespace` for an application domain's namespace and GHCR image-pull secret, plus `linode`, `cloudflare`, `github`, and `openrouter` for cloud and SaaS integrations) and project-specific modules under `projects/<domain>/<project>/infrastructure/terraform/<module>/` (`main.tf`, `variables.tf`, `outputs.tf`, and a `tests/` folder of mock-provider tests): `postgres-backups-bucket` and `postgres-backups-secret` in persistence, and `database` in caelundas-db (the role's password and Secrets). Only the root pins exact provider versions; child modules declare compatible `~>` ranges so routine minor and patch provider upgrades touch only the root, while Dependabot's `group-by: dependency-name` keeps any major bump atomic across directories. The root keeps what only it can hold: exact provider pins, state, `import` and `moved` blocks, tokens, provider wiring from the cluster's kubeconfig, and the `depends_on` (`module.linode.cluster_ready_id`) that orders in-cluster resources after the cluster. Every deployed application domain shares `applications.tf`, instantiating `./modules/namespace` and any project module without adding another top-level `.tf` file per application. The apps do not set `CreateNamespace`, so the namespace module creates the app's namespace.
- **`infrastructure` is `type:infrastructure`, not `type:package`, so it may depend on any project, applications included.** The `packages-do-not-depend-on-applications` codependix rule and its `@nx/enforce-module-boundaries` twin both select `type:package`, and an `allow` cannot exempt a source from a `forbid`; typing the project apart is how the owner's rule stays one tag instead of an exception list. Keep `implicitDependencies` listing every project that holds a module.
- A live resource that moves from the root into a module needs a `moved` block in the root, or a plan destroys and recreates it. The `terraform-format`, `terraform-validate`, `tflint`, and `trivy-config` targets, the CI and CD path filters, and Dependabot read `infrastructure/terraform/modules` and `projects/*/*/infrastructure/terraform`, and `infrastructure` depends on the projects that hold modules, so `nx affected` runs them when a module changes.
- The kubernetes and helm providers are configured from `module.linode.kubeconfig_base64` in `main.tf` (because Terraform child modules cannot configure providers that root modules inherit), so every Kubernetes and Helm resource that calls the cluster sits outside `modules/linode` and depends on `module.linode.cluster_ready_id`. The known caveats are in the README.
- `region` is the cluster's region and `object_storage_region` the buckets' (`us-iad-2`, whose S3 endpoint is `us-iad-18`). `refresh_documentation_key_hash` pins the OpenRouter key to import and skips the lookup by name, which a plan under a mock provider cannot make.
- The `argo-cd` chart has no ApplicationSet switch, so `values/argocd.yaml` sets `applicationSet.replicas: 0`.
- Namespaces and secrets use `kubernetes_namespace_v1` and `kubernetes_secret_v1`, since the unsuffixed ones are deprecated in provider 3.x.
- New cloud-visible resources carry the `organizzolini_` address prefix and the `organizzolini-` label prefix.

**Terraform tests**: `tests/` holds the `terraform test` suites written in HCL, which run against `mock_provider` blocks, so they need no credentials. `nx run infrastructure:terraform-validate` initializes the root and each project module with `-backend=false`, validates it, and runs its tests when it has a `tests/` folder. A mock provider cannot import, so the root's suite overrides each imported resource.

### cloudflared Chart

**Purpose**: Run the remotely managed Cloudflare Tunnel connector in the `organizzolini` namespace. The connector dials out, so the chart has no Service and no ingress rules: routing lives in Cloudflare.

- The token comes from the `cloudflared-token` Secret (key `token`) through `TUNNEL_TOKEN`. The `organizzolini` Terraform root creates that Secret.
- `image.tag` is pinned to an exact release, never `latest`. Bump it deliberately.
- `metricsPort` (2000) serves `/healthcheck` (the process is up) for liveness and `/ready` (a connection to Cloudflare's edge is registered) for readiness. It binds `0.0.0.0` so the kubelet can reach it.
- Pods run as uid 65532 with a read-only root filesystem, no privilege escalation, all capabilities dropped, and the `RuntimeDefault` seccomp profile.

`tests/cloudflared_test.yaml` asserts on rendered YAML only, so it needs no cluster or tunnel.

### postgres Chart

**Purpose**: The shared PostgreSQL cluster, owned by the persistence project at `projects/common/persistence/infrastructure/helm/postgres`, in the `organizzolini` namespace, as CloudNativePG resources: a `Cluster` (`postgres`, PostgreSQL 18 pinned to an exact minor), a managed role and `Database` per project database, a `Pooler` (`postgres-pooler-rw`, PgBouncer in transaction mode), and Barman Cloud backups (`ObjectStore` `postgres-backups` with 30-day retention, and a daily `ScheduledBackup` at 03:00 UTC).

- `projects` lists each project with its `databases`. Each project gets role `<name>_username` (password from the `<name>-postgres` Secret) and each database a `Database` resource whose PostgreSQL name is `<name>_<database>`, owned by that role, with schema `<name>`. Adding a project is adding a list entry, as with `POSTGRES_PROJECTS` in the local Compose file.
- The direct service is `postgres-rw`; the app and jobs address the pooler, `postgres-pooler-rw`.
- The volume uses the `linode-block-storage-retain` storage class, so deleting the `Cluster` keeps its data.
- The chart needs the CloudNativePG operator and the Barman Cloud plugin CRDs, and the `postgres-backups` and `<name>-postgres` Secrets from the `organizzolini` Terraform root.

`tests/postgres_test.yaml` asserts on rendered YAML only, since the CRDs are not installed locally.

### postgres Runbooks

**Connect to the database**: forward the direct service and read the password from the `caelundas-postgres` Secret:

```bash
kubectl port-forward -n organizzolini svc/postgres-rw 5433:5432
```

**Copy data between local and the cluster**: each `*-db` project has a `sync` target that forwards the cluster's database, moves the tables from `--source` to `--target`, and closes the forward afterwards. Each end is `local`, `production`, or `staging`. Run the `--dry-run` first. For a merge it connects, reads, and writes nothing, and says what would change; for a replace it checks the client tools and names the tables it would drop.

```bash
nx run caelundas-db:sync -- --source local --target production --dry-run
nx run caelundas-db:sync -- --source local --target production
nx run caelundas-db:sync -- --source production --target local
```

The default `--mode merge` inserts the rows the target lacks and updates the ones that differ, deleting nothing, and the source always wins; `--mode replace` drops the tables and creates them again from the source. Use `--table` to move only some tables. The target needs `kubectl` pointed at the cluster; the [persistence README](../projects/common/persistence/README.md#syncing-with-the-cluster) lists every option.

**Copy staging to production**: `nx run caelundas-db:sync -- --source staging --target production`, with `--dry-run` first. Both databases are reached over the one forward.

**Rehearse a restore**: bootstrap a throwaway `Cluster` from `postgres-backups` with a `recoveryTarget`, check the row counts against the live cluster, then delete it. Never restore over `postgres`.

### argocd Chart

**Purpose**: The Argo CD app-of-apps tree (this repository's `helm/argocd` chart, not the upstream `argo-cd` chart that Terraform installs as the `argocd` release). Each `applications` entry renders one `Application` in the `argocd` namespace, ordered by `argocd.argoproj.io/sync-wave` (0 cert-manager, 1 cloudnative-pg, 2 plugin-barman-cloud, 3 postgres, 4 cloudflared, 5 the two caelundas apps). The chart also renders the `batch-low` PriorityClass (value -10, `preemptionPolicy: Never`, not global), which batch Jobs use.

- Upstream entries (`chart`) pin an exact `version`, never a range. `cert-manager` installs its CRDs through a Helm parameter and uses `ServerSideApply=true`; the two operator namespaces set `CreateNamespace=true`.
- Repository entries (`path`) take `valueFiles` relative to the chart path; an entry starting with `$values/` is a path in the repository (a project's own `helm-values.yaml`), which makes the Application multi-source with a `ref: values` source (Argo CD 2.6 or later; the pinned chart installs 3.x). `organizzolini` and `caelundas` come from Terraform, so their apps do not set `CreateNamespace`.
- Every Application auto-syncs with `prune` and `selfHeal`, retries with backoff, and sets `SkipDryRunOnMissingResource=true`.
- The root `Application` created by the `organizzolini` Terraform root points at this chart's path.

`tests/applications_test.yaml` asserts on rendered YAML: the wave order, exact upstream pins, automated sync, dry-run skipping, the caelundas values, and the PriorityClass.

**Read drift** between the repository and the cluster:

```bash
kubectl get applications -n argocd            # Sync and Health per app
argocd app diff --core <name>                 # the live-versus-desired diff, read from the cluster without an Argo CD server
```

## Helm Chart References

- Chart metadata: [helm/kubernetes-deployment/Chart.yaml](helm/kubernetes-deployment/Chart.yaml)
- Base values: [helm/kubernetes-deployment/values/base.yaml](helm/kubernetes-deployment/values/base.yaml)
- Templates: [helm/kubernetes-deployment/templates/](helm/kubernetes-deployment/templates/)
- Chart metadata: [helm/kubernetes-job/Chart.yaml](helm/kubernetes-job/Chart.yaml)
- Base values: [helm/kubernetes-job/values/base.yaml](helm/kubernetes-job/values/base.yaml)
- Templates: [helm/kubernetes-job/templates/](helm/kubernetes-job/templates/)
- Chart metadata: [helm/cloudflared/Chart.yaml](helm/cloudflared/Chart.yaml)
- Base values: [helm/cloudflared/values/base.yaml](helm/cloudflared/values/base.yaml)
- Templates: [helm/cloudflared/templates/](helm/cloudflared/templates/)
- Chart metadata: [postgres/Chart.yaml](../projects/common/persistence/infrastructure/helm/postgres/Chart.yaml)
- Base values: [postgres/values/base.yaml](../projects/common/persistence/infrastructure/helm/postgres/values/base.yaml)
- Templates: [postgres/templates/](../projects/common/persistence/infrastructure/helm/postgres/templates/)
- Chart metadata: [helm/argocd/Chart.yaml](helm/argocd/Chart.yaml)
- Base values: [helm/argocd/values/base.yaml](helm/argocd/values/base.yaml)
- Templates: [helm/argocd/templates/](helm/argocd/templates/)

## Kubernetes Deployment

See [README.md](README.md) for the Helm deploy commands and the `nx run infrastructure:*` targets. `terraform-validate` (validate and test) and `compose-config` of this project run in CI as part of `lint-code`, as do `deployment:helm-lint`, `deployment:helm-test`, and the linters of the `integration` project (`kubeconform`, `kube-linter`, `pluto`, `tflint`), in the Lint leg of [continuous-integration.yml](../../.github/workflows/continuous-integration.yml).

## Linters

The `helm-lint` and `helm-render` commands, and targets, of the `deployment` project discover the Helm releases, so none is listed anywhere: every folder holding a `Chart.yaml` directly under this project's `helm/` or under a project's own `infrastructure/helm/` (the `postgres` chart lives in the persistence project) installs as `<chart>` with `values/base.yaml`, and every `projects/*/*/infrastructure/helm-values.yaml` installs as `<chart>-<project>`, layered over the base of the chart its top-level `chart` key names (the chart ignores the key). The namespace comes from the Argo CD Application in `helm/argocd/values/base.yaml` whose `path` and `valueFiles` (a project file as `$values/<path>`) match the release, else `default`; an empty `image.tag` in the values is filled with a placeholder so the chart renders. A chart whose release the files cannot describe adds an optional `release.yaml` beside `Chart.yaml` with `namespace` and `strings` (extra `--set-string` pairs), as `argocd` does for its namespace. `deployment:helm-lint` runs `helm lint --strict` over the releases, and `deployment:helm-render` templates them into `dist/deployment/helm-render/`, which `integration:kubeconform`, `integration:kube-linter`, `integration:pluto`, and `integration:trivy-config` read. The four linters are defined in `nx.json` and applied to the `integration` project by its `name:integration` tag; they read this project's charts and Terraform through their inputs. Chart names must be unique across both places. Add a chart or values file and the next run picks it up; edit no code. Only charts every project shares stay in this folder; a chart for one project or one common project belongs in that project's `infrastructure/` folder.

- **kubeconform**: strict schemas for Kubernetes 1.37.0 plus the datreeio CRDs catalog for Argo CD, CloudNativePG, Barman Cloud, and cert-manager. A kind with no schema fails, so nothing is skipped. It reads schemas from raw.githubusercontent.com.
- **kube-linter**: runs its default checks, which include the hardening ones, with no config and no exclusions. Fix the chart, not the check.
- **pluto**: a removed API fails, a deprecated one prints and passes.
- **integration:trivy-config**: also scans the rendered manifests at CRITICAL and HIGH. Fix the chart; never add a trivyignore entry.
- **tflint**: `terraform/.tflint.hcl` enables the bundled terraform ruleset (`preset = "all"`).
- **hadolint** (configuration project): `configuration/lint/hadolint.yaml` ignores no rule: the Dockerfile pins `tini`, builds on the full Node image so no `apt-get` runs in the install stage, and starts with `node main.js` under `tini`, with no shell.
- **actionlint** and **zizmor** (configuration project): `.github/actionlint.yaml` and `.github/zizmor.yml` record every ignored message and changed rule with its reason.

A failure prints the tool's own message with the file and line; the rendered file name is the release, so open `dist/deployment/helm-render/<release>.yaml` to see what was linted.

## Consolidating the Terraform State

The `openrouter`, `github`, `linode`, and `organizzolini` roots became one `organizzolini` root, and its state moves to the `organizzolini-terraform-state` bucket. Two buckets are renamed with it (`organizzolini-codebase-terraform-state` to `organizzolini-terraform-state`, `organizzolini-codebase-nx-cache` to `organizzolini-nx-cache`), and Linode cannot rename a bucket, so each is a new bucket and the old one is deleted by hand.

A person does this **before the pull request merges**: Continuous Deployment applies on any change under `infrastructure/terraform`, and against a state that holds only the cluster it would plan every other resource as a create, including a second set of keys. Never re-import instead: the `nx_cache_*` keys' secrets exist only in the old state.

Run every Terraform command below with the version CI pins (`terraform_version` in `.github/actions/setup-codebase/action.yml`, currently 1.17.2): the state file records the version that last wrote it, and an older Terraform cannot read a newer state. Work in an empty directory outside the repository, keep every file there until the last step, and run nothing else that applies Terraform meanwhile. The original `*.tfstate` objects stay untouched in the original bucket, so rolling back is restoring the four `TERRAFORM_STATE_*` secrets.

1. **Back up** the four states with the old key (the one the `TERRAFORM_STATE_*` secrets hold now):

   ```bash
   mkdir ~/terraform-state-move && cd ~/terraform-state-move
   export AWS_ENDPOINT_URL_S3=https://us-iad-18.linodeobjects.com
   export AWS_ACCESS_KEY_ID=<old access key> AWS_SECRET_ACCESS_KEY=<old secret key>
   for root in openrouter github linode organizzolini; do
     aws s3 cp "s3://organizzolini/${root}.tfstate" "${root}.tfstate" --endpoint-url "${AWS_ENDPOINT_URL_S3}"
   done
   mkdir backup && cp ./*.tfstate backup/
   ```

2. **Merge** the three older states into the cluster's `organizzolini.tfstate`. Addresses do not change, so nothing is recreated. Data sources are skipped, since they refresh, and a module moves whole:

   ```bash
   for root in openrouter github linode; do
     terraform state list -state="${root}.tfstate" \
       | grep -v '^data\.' | sed -E 's/^(module\.[^.]+)(\[.*\])?\..*/\1/' | sort -u \
       | while read -r address; do
           terraform state mv -state="${root}.tfstate" -state-out=organizzolini.tfstate "${address}" "${address}"
         done
   done
   terraform state list -state=organizzolini.tfstate | grep -v '^data\.'
   ```

3. **Drop what the renames replace**, so Terraform does not try to destroy a non-empty bucket. Both buckets exist only to be recreated under the new names:

   ```bash
   terraform state rm -state=organizzolini.tfstate \
     linode_object_storage_bucket.terraform_state linode_object_storage_key.terraform_state \
     linode_object_storage_bucket.nx_cache
   ```

   Skip an address the earlier `state list` did not show.

4. **Create the new state bucket** while the state is still local. Put a `backend_override.tf` beside the root's files that swaps the backend, then apply only the bucket and its key:

   ```bash
   cd <repository>/infrastructure/terraform
   printf 'terraform {\n  backend "local" {\n    path = "%s/organizzolini.tfstate"\n  }\n}\n' "$HOME/terraform-state-move" > backend_override.tf
   export TF_VAR_linode_token=... TF_VAR_github_token=... TF_VAR_openrouter_management_key=...
   export TF_VAR_cloudflare_api_token=... TF_VAR_cloudflare_account_id=... TF_VAR_cloudflare_zone_id=...
   export TF_VAR_ghcr_pull_token=...   # the GHCR_PULL_TOKEN secret's value: a classic token with read:packages
   terraform init -reconfigure
   terraform plan
   terraform apply -target=linode_object_storage_bucket.terraform_state -target=linode_object_storage_key.terraform_state
   ```

   The plan should create the new state bucket and key and the new `nx_cache` bucket, and replace or update the cache keys and the three `NX_CACHE_*` variables, and nothing else.

5. **Copy the state to the new bucket** with the new key (read it without printing it), then remove the override:

   ```bash
   export AWS_ACCESS_KEY_ID="$(terraform output -raw terraform_state_access_key)"
   export AWS_SECRET_ACCESS_KEY="$(terraform output -raw terraform_state_secret_key)"
   rm backend_override.tf
   terraform init -migrate-state -force-copy -backend-config="bucket=organizzolini-terraform-state"
   terraform plan   # the same plan as before, now read from the new bucket
   ```

6. **Switch the secrets, then re-run the Infrastructure check and merge.** Pipe each value in, so none lands in your shell history. The `terraform_state_endpoint` output should read `https://us-iad-18.linodeobjects.com`:

   ```bash
   printf %s organizzolini-terraform-state | gh secret set TERRAFORM_STATE_BUCKET -R organizzolini/codebase
   terraform output -raw terraform_state_endpoint | gh secret set TERRAFORM_STATE_ENDPOINT -R organizzolini/codebase
   printf %s "${AWS_ACCESS_KEY_ID}" | gh secret set TERRAFORM_STATE_ACCESS_KEY_ID -R organizzolini/codebase
   printf %s "${AWS_SECRET_ACCESS_KEY}" | gh secret set TERRAFORM_STATE_SECRET_ACCESS_KEY -R organizzolini/codebase
   ```

   Re-run the pull request's `Infrastructure` check, which is required. Its plan comment must match step 5's plan, and nothing else. Merge straight after: until then, any other run that applies the old roots' code would read the new bucket, which holds only the merged state. The apply on merge creates the new Nx cache bucket and keys.

7. **Clean up** after a week of clean runs. Delete the two old buckets with their objects, and the old state bucket's key, in Cloud Manager, or with `aws s3 rb --force` and the `nx_cache_provisioner` key from `terraform state show` (it reaches every bucket). Then `terraform state rm` the original `state` bucket and key, and delete them from `modules/linode` and `bucket_label` from `variables.tf`:

   ```bash
   export AWS_ACCESS_KEY_ID=<provisioner access key> AWS_SECRET_ACCESS_KEY=<provisioner secret key>
   aws s3 rb s3://organizzolini-codebase-nx-cache --force
   aws s3 rb s3://organizzolini-codebase-terraform-state --force
   ```

   The original `organizzolini` bucket and key set `prevent_destroy` so that Terraform cannot delete them itself.

Every developer's local read-only Nx cache key points at the deleted bucket: delete `~/.config/codebase/nx-shared-cache-remote.env` and run `nx run installation:start:remote-cache` for a new one.

## Caelundas Ingestion

**Start a run**: Actions, then **caelundas-cli**, then **Run workflow**. The one input is `environment`, the CLI's dotenv text, pre-filled with the Environment section of `projects/caelundas/caelundas-cli/configuration/.env.default` (`LATITUDE`, `LONGITUDE`, `START_DATE`, `END_DATE`; a test keeps the two equal). The workflow parses nothing: it writes the input to a file through `env:` and runs `helm install caelundas-cli-<run_id>` into the `caelundas` namespace with `--set-file envFile=<file>`, so the chart mounts the text as `/app/configuration/.env` and the CLI's own Zod schema validates every line (a bad line fails the Job's pod with the schema's message in its logs, not the workflow). A new CLI option needs no workflow change. While the image tag in `projects/caelundas/caelundas-cli/infrastructure/helm-values.yaml` is empty (no release yet), `helm install` fails with the chart's `image.tag is required (no release of ghcr.io/organizzolini/caelundas-cli yet)`. It authenticates with the `KUBECONFIG` repository secret through `azure/k8s-set-context`, does not wait for the Job, and appends the chart's `NOTES.txt` to the run summary. A green run means the Job was created, not that the ingestion finished: follow it with the commands below. The Actions form's string box is a single line, so send multi-line text from the CLI: `gh workflow run caelundas-cli.yml -f environment="$(cat my.env)"`. The Postgres settings and password come from the chart and the `caelundas-postgres` Secret, never from the input, and the ConfigMap holds no secret. One run is one Job, one range: split a long range into several runs (a year takes about 45 minutes).

**Follow it**: the run summary prints these with the release name filled in.

```bash
kubectl get jobs -n caelundas
kubectl get pods -n caelundas -l job-name=<release-name>
kubectl logs -n caelundas -l job-name=<release-name> --prefix --tail=50
```

**Clean up**: Argo CD never tracks the release, so it neither prunes nor reports it. The Job's `ttlSecondsAfterFinished` (86400) removes it a day after it finishes; `helm uninstall <release-name> -n caelundas` tidies the release record.

**Duration**: one year takes about 45 minutes on 1 CPU at about 800 MiB peak (limit 1.5 GiB), and a failed pod retries up to three more times (`backoffLimit: 3`); the CLI upserts, so a retry repeats no row. The Job requests 1 GiB, so running a second ingestion beside the first does not fit beside the platform on the one 4 GB node: the autoscaler adds the second node (about $24 a month while it lasts, at most 2 nodes).

**Night sky, one-off**: the `stars`, `constellations` and `constellation_edges` tables come from `nx run caelundas-cli:start:night-sky` run locally against three hand-downloaded files (see the caelundas-cli README). Restore just those tables into `caelundas_staging` (or production) with the `pg_dump`/`pg_restore` pair from the postgres runbook, adding `--table stars --table constellations --table constellation_edges` to both. A Job route is not provided: the image carries no night-sky input files.

## Troubleshooting

- **Job stuck in `Pending`** — inspect with `kubectl describe job <name>`, then the pod. Usual causes are an image pull failure against GHCR or insufficient cluster CPU/memory.
- **`exec format error`** — the image was built for arm64. Rebuild with `--platform linux/amd64`.

## Key Files

- [../.github/workflows/caelundas-cli.yml](../.github/workflows/caelundas-cli.yml): On-demand ingestion workflow
- [helm/kubernetes-job/templates/job.yaml](helm/kubernetes-job/templates/job.yaml): Job template
- [helm/kubernetes-job/templates/\_helpers.tpl](helm/kubernetes-job/templates/_helpers.tpl): Helpers
- [terraform/main.tf](terraform/main.tf): Backend, exact provider pins, and the provider wiring from the cluster's kubeconfig
- [terraform/kubernetes.tf](terraform/kubernetes.tf): Platform namespace and cluster secrets (`postgres-backups` from the persistence module, `cloudflared-token`)
- [terraform/argocd.tf](terraform/argocd.tf) and [values/argocd.yaml](terraform/values/argocd.yaml): Argo CD core and the root Application
- [terraform/applications.tf](terraform/applications.tf): Deployed application namespaces (`./modules/namespace`) and database module calls
- [terraform/integrations.tf](terraform/integrations.tf): Module calls, imports, and state moves for Linode, Cloudflare, OpenRouter, and GitHub
- [terraform/modules/](terraform/modules/): Nested child modules (`cloudflare`, `github`, `linode`, `namespace`, `openrouter`)
