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
    ├── main.tf              # Backend, exact provider pins, imports, and module composition
    ├── moved.tf             # `moved` blocks for resources that changed address
    ├── outputs.tf           # Root outputs
    ├── variables.tf         # Root variables
    ├── modules/             # Platform child modules instantiated by the root
    │   ├── cloudflare/      # Zone, Cloudflare Tunnel, and its routing
    │   ├── cluster-reader/  # Read-only service account, its role bindings, and its kubeconfig
    │   ├── database/        # A project's namespace, database logins, and their Secrets
    │   │   └── modules/image-pull-secret/ # The ghcr-pull Secret in a given namespace
    │   ├── github/          # Repository settings, main ruleset, Actions variables and secrets, KUBECONFIG
    │   ├── kubernetes/      # Platform namespace, cluster Secrets, Argo CD core, and argocd-values.yaml
    │   ├── linode/          # LKE cluster, readiness wait, and Object Storage buckets and keys
    │   ├── openrouter/      # OpenRouter workspace, key, guardrail, and preset
    │   └── public-address/  # A public host's proxied CNAME and tunnel routes
    └── tests/               # Mock-provider unit tests
```

### kubernetes-deployment Chart

**Purpose**: Deploy long-running services as a Deployment, Service, and PodDisruptionBudget. The application migrates its own database at startup, under a Postgres advisory lock, so replicas starting together migrate one at a time and the chart has no hook.

- `image.tag: ""` (default) renders nothing, so Argo CD reports the app Synced/Healthy before the first release. The release commit sets the tag to the project's own version, from its `package.json`.
- The Deployment exposes `containerPort` (8080 for every application) as `http`, and a `probes` port when liveness probes use another port (Lightship uses 9000).
- The Deployment pods and the Service selector both carry `app.kubernetes.io/component: server`.
- `replicaCount` is 2, and the pods prefer different nodes, so one restarting leaves the other serving. The pool is capped at one node, so losing that node still takes them all down. Limits kept in a process multiply by the count: before raising it, check `MAX_CONCURRENT_ANALYTICAL_QUERIES` in persistence, which protects the 3Gi Postgres, and the pooler's 300 client connections. Raise a memory request only while everything still fits on one node: a pod that does not fit stays Pending, which stalls its rollout.
- A rollout starts one new pod and waits for its readiness before stopping an old one (`maxUnavailable: 0`), so a release that never becomes ready leaves the old pods serving. A stopping pod leaves the Service, then sleeps 35 seconds to finish its requests, past the 30-second limit on an analytical query. A PodDisruptionBudget makes a node drain evict one pod at a time.
- Old and new pods serve side by side during a rollout, and the first new pod migrates the database. So a migration must keep the running release working: add in one release, and drop or rename only in a later one.
- No container has a CPU limit, so each may use any CPU the node has idle. CPU requests share the node out when it is busy: Postgres requests a whole core, so it gets the most. Memory keeps its limits, since a node out of memory kills pods instead of slowing them.
- An API's memory limit is 1Gi over a 192Mi request. Node sizes its heap from the limit (about 268 MiB at 384Mi, 536 MiB at 1Gi) and aborts at the heap's end, so a crash there shows as exit code 134, not `OOMKilled`.

Each application owns its values: `projects/caelundas/caelundas-api/infrastructure/helm-values.yaml` and `projects/caelundas/caelundas-web/infrastructure/helm-values.yaml` layer over this chart's `values/base.yaml`, next to the application's `docker-compose.yml`.

### kubernetes-job Chart

**Purpose**: Run one container image to completion as a Job: today only the caelundas-cli ingestion, which writes to Postgres and leaves nothing on disk. Use a Deployment for anything that serves requests continuously.

The chart is the smallest correct Job: the image (`image.tag` is required, so an empty tag fails the render with `image.tag is required (no release of <repository> yet)` instead of pulling `repository:`), `args`, `env`, `resources`, `backoffLimit`, `ttlSecondsAfterFinished`, and an optional `priorityClassName`. The pod runs as uid 10001 under the `RuntimeDefault` seccomp profile with a read-only root filesystem, no privilege escalation and all capabilities dropped, with an `emptyDir` at `/tmp`. `envFile` and `envFileMountPath` hold the text of a dotenv file (`--set-file envFile=my.env`) and where it appears: `configmap.yaml` renders the ConfigMap `<fullname>-env`, and the Job mounts it read-only at the path through `subPath`. `env` is rendered as a template, so an entry can read a value a release sets. A ConfigMap is not private, so it is never for secrets: a password stays a Secret reference in `env`. `envFile` without a mount path fails the render.

`projects/caelundas/caelundas-cli/infrastructure/helm-values.yaml` layers over `values/base.yaml` for the ingestion Job: `batch-low` priority, `args: [main.js, caelundas]` (the image runs `node`), the Postgres environment, whose database is the `database` value (`caelundas_staging`), and `envFileMountPath: /app/configuration/.env`, the file the CLI's `ConfigModule` reads relative to its working directory.

**Chart tests**: `tests/*_test.yaml` holds helm-unittest suites, run by `nx run deployment:helm-test` over every chart that has a `tests/` folder.

**Terraform root**: `infrastructure/terraform` is the one root for all of this repository's infrastructure, in one state (`organizzolini.tfstate`); it replaces the former `openrouter`, `github`, `linode`, and `organizzolini` roots, so no root reads another's state and there is no apply order to keep. `main.tf` holds only the backend, exact provider pins, kubeconfig provider wiring, `import` blocks, and module calls (`modules/linode`, `modules/cloudflare`, `modules/openrouter`, `modules/github`, `modules/kubernetes`, `modules/cluster-reader`, and each deployed project's own Terraform folders). What it holds and how to run it are in the [README](README.md#the-cluster-in-the-terraform-root), and Key Files below maps each file. Its conventions:

- **Central root composes; platform and shared modules live under `terraform/modules/`, and each project keeps its own Terraform folders.** The root calls nested modules under `infrastructure/terraform/modules/<module>/` (`linode`, `cloudflare`, `github`, `openrouter`, `kubernetes`, `cluster-reader`, `database`, its nested `database/modules/image-pull-secret`, the `ghcr-pull` Secret in the namespace it is given, and `public-address`, a project's proxied CNAME and tunnel routes, which the root hands to `cloudflare` in order) and project-owned modules under `projects/<domain>/<project>/infrastructure/terraform/<module>/` (`main.tf`, `variables.tf`, `outputs.tf`, and a `tests/` folder of mock-provider tests): `postgres-backups-bucket` and `postgres-backups-secret` in persistence, `database` in caelundas-db, enumerrans-db, meanderaw-db and lexico-db, and `address` in caelundas-web and enumerrans-web. The `database` and `address` folders call the shared module with their project's own values. `database` takes a `project` name and owns that project's namespace, which its `*-api`, `*-web` and `*-cli` share, the `ghcr-pull` Secret on the namespace's default service account, the `<project>_username` role's password and Secrets, and the read-only `<project>_reader` role's password and Secret, which only `organizzolini` holds. The root calls it once per deployed project, through that project's folder, so every database is set up the same way. `modules/kubernetes` calls `database`'s `image-pull-secret` again for `organizzolini`. Only the root pins exact provider versions; child modules declare compatible `~>` ranges so routine minor and patch provider upgrades touch only the root, while Dependabot's `group-by: dependency-name` keeps any major bump atomic across directories.
- **To add a deployed project**, give its `*-db` an `infrastructure/terraform/database/` folder and, if it has a public host, its `*-web` an `infrastructure/terraform/address/` folder, copied from a deployed project's with its own `project` and `hostname` in the copy and its test. In `main.tf`, call each (the address also needs `providers = { cloudflare = cloudflare }`, because the folder declares that provider to name its source), add its `ingress_rules` to `module.cloudflare`'s, and add its `namespace` and `reader_secret_name` to `module.cluster_reader`'s two lists. List each project in `implicitDependencies`, and add the name to the postgres chart's `projects`. Add the project to the root's test suite in `terraform/tests/` first, and afterwards to the lists of projects, namespaces and readers that this file and the [README](README.md#the-cluster-in-the-terraform-root) write out by hand. A new project needs no `moved` block.
- **`infrastructure` is `type:infrastructure`, not `type:package`, so it may depend on any project, applications included.** The `packages-do-not-depend-on-applications` codependix rule and its `@nx/enforce-module-boundaries` twin both select `type:package`, and an `allow` cannot exempt a source from a `forbid`; typing the project apart is how the owner's rule stays one tag instead of an exception list. Keep `implicitDependencies` listing every project that holds a module.
- A live resource that moves from the root into a module needs a `moved` block in the root, or a plan destroys and recreates it. The `terraform-format`, `terraform-validate`, `tflint`, and `trivy-config` targets, the CI and CD path filters, and Dependabot read `infrastructure/terraform/modules`, modules nested at `modules/*/modules/*`, and `projects/*/*/infrastructure/terraform`, and `infrastructure` depends on the projects that hold modules, so `nx affected` runs them when a module changes.
- The kubernetes and helm providers are configured from `module.linode.kubeconfig_base64` in `main.tf` and inherited by `modules/kubernetes` and the project modules, which order after the cluster through `module.linode.cluster_ready_id` (and `module.kubernetes.platform_namespace` for application database modules). The known caveats are in the README.
- `region` is the cluster's region and `object_storage_region` the buckets' (`us-iad-2`, whose S3 endpoint is `us-iad-18`). `refresh_documentation_key_hash` pins the OpenRouter key to import and skips the lookup by name, which a plan under a mock provider cannot make.
- The `argo-cd` chart has no ApplicationSet switch, so `modules/kubernetes/argocd-values.yaml` sets `applicationSet.replicas: 0`.
- Namespaces and secrets use `kubernetes_namespace_v1` and `kubernetes_secret_v1`, since the unsuffixed ones are deprecated in provider 3.x.
- New cloud-visible resources carry the `organizzolini_` address prefix and the `organizzolini-` label prefix.

**Terraform tests**: `tests/` holds the `terraform test` suites written in HCL, which run against `mock_provider` blocks, so they need no credentials. `nx run infrastructure:terraform-validate` initializes the root and each project module with `-backend=false`, validates it, and runs its tests when it has a `tests/` folder. A mock provider cannot import, so the root's suite overrides each imported resource.

**Read-only cluster access**: `modules/cluster-reader` creates the `cluster-reader` service account in `organizzolini`, whose kubeconfig goes to cloud agents ([README](README.md#read-only-access-for-agents) covers extracting and rotating it). It holds the built-in `view` role, reads cluster-scoped and operator resources, forwards ports in `organizzolini`, `caelundas`, `enumerrans`, `meanderaw` and `lexico`, and reads each project's `<project>-postgres-reader` Secret, by name. The root passes those names from each project's `module.<project>_database`, and the module refuses an empty set, which RBAC would read as every Secret. Keep it that narrow:

- **The Postgres chart must not go back to in-tree `barmanObjectStore` backups.** Port forwarding reaches the CloudNativePG instance manager's unauthenticated `localhost:8010`, which returns the WAL storage credentials for that setup. Keep the Barman Cloud plugin.
- **A ConfigMap must never hold a secret.** `view` reads every ConfigMap in every namespace, including the one `kubernetes-job` stores `envFile` in.
- No rule may name `pods/exec`, `pods/*`, or a wildcard on the core group: Kubernetes can authorize a WebSocket exec as a `get`.
- `view` is aggregated: a chart or operator whose ClusterRole carries `rbac.authorization.k8s.io/aggregate-to-view` widens this account. Read such a role before installing it, and never let one grant Secrets. Today only cert-manager's does, for its certificate resources.
- The `postgresql.cnpg.io`, `barmancloud.cnpg.io`, `argoproj.io` and `metrics.k8s.io` rules cover every resource in those groups, so an Argo CD `Application` must not carry a secret in its Helm values.

### cloudflared Chart

**Purpose**: Run the remotely managed Cloudflare Tunnel connector in the `organizzolini` namespace. The connector dials out, so the chart has no Service and no ingress rules: routing lives in Cloudflare.

- The token comes from the `cloudflared-token` Secret (key `token`) through `TUNNEL_TOKEN`. The `organizzolini` Terraform root creates that Secret.
- `image.tag` is pinned to an exact release, never `latest`. Bump it deliberately.
- `metricsPort` (2000) serves `/healthcheck` (the process is up) for liveness and `/ready` (a connection to Cloudflare's edge is registered) for readiness. It binds `0.0.0.0` so the kubelet can reach it.
- Pods run as uid 65532 with a read-only root filesystem, no privilege escalation, all capabilities dropped, and the `RuntimeDefault` seccomp profile.

`tests/cloudflared_test.yaml` asserts on rendered YAML only, so it needs no cluster or tunnel.

### postgres Chart

**Purpose**: The shared PostgreSQL cluster, owned by the persistence project at `projects/common/persistence/infrastructure/helm/postgres`, in the `organizzolini` namespace, as CloudNativePG resources: a `Cluster` (`postgres`, PostgreSQL 18 pinned to an exact minor), a managed role and `Database` per project database, a `Pooler` (`postgres-pooler-rw`, PgBouncer in transaction mode), and Barman Cloud backups (`ObjectStore` `postgres-backups` with 30-day retention, and a daily `ScheduledBackup` at 03:00 UTC).

- `projects` lists each project with its `databases`. Each project gets role `<name>_username` (password from the `<name>-postgres` Secret), the read-only role `<name>_reader` (password from `<name>-postgres-reader`), and each database a `Database` resource whose PostgreSQL name is `<name>_<database>`, owned by that role, with schema `<name>`. Every project's databases get DuckLake (pg_duckdb, pg_ducklake, and the `ducklake_superuser` grant), in the cluster and locally, so `sync --mode replace` or an import that drops and recreates tables fails for a table the target lacks: migrate the target first. Every project's role may schedule pg_cron jobs as itself (the `cron_scheduler` grant). Adding a project is adding a list entry, as with `POSTGRES_PROJECTS` in the local Compose file.
- The direct service is `postgres-rw`; the app and jobs address the pooler, `postgres-pooler-rw`.
- The volume uses the `linode-block-storage-retain` storage class, so deleting the `Cluster` keeps its data.
- pg_duckdb, pg_ducklake, pg_cron, and `cron_scheduler` are mounted as an image volume extension named `analytical`, from the persistence project's extension image at `image.tag`. Their settings come from the chart's `files/analytical.conf`.
- A `Database` resource creates the `cron` database (`cron.database_name`), where pg_cron keeps its jobs. The `cron_scheduler` extension there gives the role of the same name the scheduling grants, which a `Database` cannot declare. Never grant them to a project's role by hand.
- The chart needs the CloudNativePG operator and the Barman Cloud plugin CRDs, and the `postgres-backups`, `<name>-postgres`, `<name>-postgres-reader`, and `ghcr-pull` Secrets from the `organizzolini` Terraform root. The cluster pulls the extension image with `ghcr-pull`.

`tests/postgres_test.yaml` asserts on rendered YAML only, since the CRDs are not installed locally.

### postgres Runbooks

**Connect to the database**: forward the direct service and read the password from the `caelundas-postgres` Secret:

```bash
kubectl port-forward -n organizzolini svc/postgres-rw 5433:5432
```

**Copy data between local and the cluster**: each `*-db` project has a `sync` target that forwards the cluster's database, moves the tables from `--source` to `--target`, and closes the forward afterwards. Each end is `local`, `production`, or `staging`. Run the `--dry-run` first. For a merge it runs the whole merge in one transaction and rolls it back, so it takes as long as the real run and holds the same locks; for a replace it checks the client tools and names the tables it would drop.

```bash
nx run caelundas-db:sync -- --source local --target production --dry-run
nx run caelundas-db:sync -- --source local --target production
nx run caelundas-db:sync -- --source production --target local
```

The default `--mode merge` inserts the rows the target lacks and updates the ones that differ, deleting nothing, and the source always wins; `--mode replace` drops the tables and creates them again from the source. Use `--table` to move only some tables. Through the forward a merge moves about 6,000 rows a second, against 60,000 on one machine. Never start one, dry or real, while a release is deploying: a migration in the starting API waits for the merge's locks and blocks readers behind it, and a Postgres restart rolls the merge back. For millions of rows, rehearse against a restored copy of the target instead of a dry run. The target needs `kubectl` pointed at the cluster; the [persistence README](../projects/common/persistence/README.md#syncing-with-the-cluster) lists every option.

**Copy staging to production**: `nx run caelundas-db:sync -- --source staging --target production`, with `--dry-run` first. Both databases are reached over the one forward.

Enumerrans is the exception: fill `enumerrans_production` by running its ingest Job there, as [Enumerrans Ingestion](#enumerrans-ingestion) describes, not with a sync. A merge keeps the tags a number has lost, and a replace cannot drop a table the `tag_trees` view reads.

**Expect a restart**: the cluster has one instance, so a restart takes every project's database down for about three minutes. Most of that is the shutdown waiting for open connections to close, up to CloudNativePG's default `smartShutdownTimeout` of 180 seconds. Two changes cause one, and a pull request with both restarts Postgres twice:

- A setting whose `context` in `pg_settings` is `postmaster`, such as the preload list or `cron.use_background_workers`. Argo CD applies it when the pull request merges, before the release builds any image. Other settings only reload.
- A new `image.tag`, which the release commit writes only when what goes into the extension image changed: the `inputs` of persistence's `docker` target (its Dockerfile, `trust-ca-bundle.sh`, `cron-scheduler`, and the Compose file that builds it). Other persistence releases leave the tag, so Postgres keeps running.

Merge such a change away from the daily backup at 03:00 UTC, and say in the pull request's rollout steps how many restarts to expect.

**Rehearse a restore**: bootstrap a throwaway `Cluster` from `postgres-backups` with a `recoveryTarget` and the live cluster's preload list, extension image, parameters, and `ghcr-pull` pull secret, check the row counts against the live cluster, then delete it. Never restore over `postgres`.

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

**Verify a rollout** against this cluster, not the default kubectl context, which may point elsewhere: export `KUBECONFIG` to the main checkout's `.kube/config`, which `installation` downloads. A rollout is done when the image tag equals the released project tag and every replica is ready. Test behavior through a port-forward and real fields, since the APIs set `playground: false`:

```bash
kubectl get deploy -n <namespace>                          # image tag and ready replicas
kubectl port-forward -n <namespace> svc/<app> 18080:80     # then curl localhost:18080/graphql
```

Time requests there too, before calling a speed target met: the shared node is several times slower than a laptop. Paging the Aspects month view in a browser took under 0.2 seconds a request locally and up to 1.0 second in production.

For a web application, open the changed page too, since an API that answers does not prove the page draws. The build has the API's address baked in, so serve the forwarded page through a local proxy that rewrites it. A browser pane that is hidden draws about one frame a second, so wait for animations to end before judging a chart.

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

## Caelundas Ingestion

**Start a run**: Actions, then **caelundas-cli**, then **Run workflow**. The `ingestion` input picks the command and the database it writes to, `caelundas into caelundas_staging` by default, which the workflow passes to the chart as `args` and `database`. The `environment` input is the CLI's dotenv text, pre-filled with the Environment section of `projects/caelundas/caelundas-cli/configuration/.env.default` (`LATITUDE`, `LONGITUDE`, `START_DATE`, `END_DATE`; a test keeps the two equal). The workflow parses nothing: it writes the input to a file through `env:` and runs `helm install caelundas-cli-<run_id>-<run_attempt>` into the `caelundas` namespace with `--set-file envFile=<file>`, so the chart mounts the text as `/app/configuration/.env` and the CLI's own Zod schema validates every line (a bad line fails the Job's pod with the schema's message in its logs, not the workflow). A new CLI option needs no workflow change. While the image tag in `projects/caelundas/caelundas-cli/infrastructure/helm-values.yaml` is empty (no release yet), `helm install` fails with the chart's `image.tag is required (no release of ghcr.io/organizzolini/caelundas-cli yet)`. It authenticates with the `KUBECONFIG` repository secret through `azure/k8s-set-context`, waits for the Job only when it runs `skyfield`, and appends the chart's `NOTES.txt` to the run summary. For calendar events a green run means the Job was created, not that the ingestion finished: follow it with the commands below. The Actions form's string box is a single line, so send multi-line text from the CLI: `gh workflow run caelundas-cli.yml -f environment="$(cat my.env)"`. The Postgres settings and password come from the chart and the `caelundas-postgres` Secret, never from the input, and the ConfigMap holds no secret. One run is one Job, one range: split a long range into several runs (a year takes about 45 minutes).

**Follow it**: the run summary prints these with the release name filled in.

```bash
kubectl get jobs -n caelundas
kubectl get pods -n caelundas -l job-name=<release-name>
kubectl logs -n caelundas -l job-name=<release-name> --prefix --tail=50
```

**Clean up**: Argo CD never tracks the release, so it neither prunes nor reports it. The Job's `ttlSecondsAfterFinished` (86400) removes it a day after it finishes; `helm uninstall <release-name> -n caelundas` tidies the release record.

**Duration**: one year takes about 45 minutes on 1 CPU at about 800 MiB peak (limit 1.5 GiB), and a failed pod retries up to three more times (`backoffLimit: 3`); the CLI upserts, so a retry repeats no row. The Job requests 1 GiB, so a second ingestion beside the first does not fit on the one 8 GB node (`g6-standard-4`, see the root's `node_type`): the pool is capped there, so its pod stays Pending until the first finishes. Run one ingestion at a time, and not during a release, whose new pods need the same room.

**Load the sky data**: the `stars`, `constellations`, `constellation_edges` and `constellation_boundaries` tables come from the CLI's `skyfield` command, so run it after a migration adds a sky table. Choose `skyfield into caelundas_staging` or `skyfield into caelundas_production` as the workflow's `ingestion`, or run `gh workflow run caelundas-cli.yml -f ingestion="skyfield into caelundas_production"`. The Job downloads its four source files into memory from pinned commits on `raw.githubusercontent.com`, applies any pending migration, and replaces the four tables in one transaction, leaving calendar events alone, so it is safe to run again. The production run goes straight to production because the sky is the same in every database, so no staging sync is needed. Either run waits for the Job and fails when it does not complete within eight minutes. The production run then restarts `caelundas-api`, which reads the sky only as it starts.

## Enumerrans Ingestion

**Start a run**: Actions, then **enumerrans-cli**, then **Run workflow**. The `environment` input picks the database, `staging` by default or `production`, which the workflow passes to the chart as `database`; the API reads production, so fill staging first and check it. The `max` input is the largest number to ingest, up to 1,000,000, which is also the default, written without commas. The workflow writes it to a file and runs `helm install enumerrans-cli-<run_id>` into the `enumerrans` namespace with `--set-file args[3]=<file>`, replacing the Job's `--max` argument, and the CLI's own parser validates it. A green run means the Job was created, not that the ingest finished: follow it with the commands in the run summary. The Job writes through `postgres-rw`. The API and the CLI migrate their database when they start, so no migration step runs first. At 1,000,000, held to the Job's 1,536 MiB and to 1 CPU, and measured on a shared machine, not the cluster, an ingest took about 3 to 5 minutes into an empty database and about 1 minute for a rerun, peaking under 250 MiB; on the cluster a first load took under 8 minutes. Keep the Job's memory request near that measured peak: the one node rarely has 1Gi unreserved, and a pod that asks for more than is free stays `Pending` with no logs. The Job has no `activeDeadlineSeconds`, so only the cap bounds its cost, not a hang, and a failed pod retries up to three more times. The ingest writes only the rows that differ, in one transaction and without truncating, so readers are not blocked and see the old rows until the commit, and a retry repeats no row.

## Troubleshooting

- **Job stuck in `Pending`** — inspect with `kubectl describe job <name>`, then the pod. Usual causes are an image pull failure against GHCR or insufficient cluster CPU/memory.
- **`exec format error`** — the image was built for arm64. Rebuild with `--platform linux/amd64`.

## Key Files

- [../.github/workflows/caelundas-cli.yml](../.github/workflows/caelundas-cli.yml): On-demand ingestion workflow
- [helm/kubernetes-job/templates/job.yaml](helm/kubernetes-job/templates/job.yaml): Job template
- [helm/kubernetes-job/templates/\_helpers.tpl](helm/kubernetes-job/templates/_helpers.tpl): Helpers
- [terraform/main.tf](terraform/main.tf): Backend, exact provider pins, kubeconfig provider wiring, imports, and module calls
- [terraform/moved.tf](terraform/moved.tf): Where resources that changed address moved to
- [terraform/outputs.tf](terraform/outputs.tf) and [terraform/variables.tf](terraform/variables.tf): Root outputs and variables
- [terraform/modules/](terraform/modules/): Nested platform child modules (`cloudflare`, `cluster-reader`, `database` with its nested `image-pull-secret`, `github`, `kubernetes`, `linode`, `openrouter`, `public-address`)
