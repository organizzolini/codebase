# Infrastructure: Kubernetes & Cloud Deployment

## Quick Start

**Purpose**: Helm charts and Terraform for Kubernetes infrastructure

### Helm (Batch Jobs)

```bash
nx run deployment:start:ingest-data --output-style=static -- --project <project> --target staging -- <command>
```

The [README](README.md#ingest-and-copy-data-in-the-cluster) covers ingesting, and copying between staging and production.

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
    │   ├── openrouter/      # OpenRouter workspace, and the keys, guardrails, and preset of affirmancy and sempientor
    │   └── public-address/  # A public host's proxied CNAME and tunnel routes
    └── tests/               # Mock-provider unit tests
```

### kubernetes-deployment Chart

**Purpose**: Deploy long-running services as a Deployment, Service, and PodDisruptionBudget. The application migrates its own database at startup, under a Postgres advisory lock, so replicas starting together migrate one at a time and the chart has no hook.

- `image.tag: ""` (default) renders nothing, so Argo CD reports the app Synced/Healthy before the first release. The release commit sets the tag to the project's own version, from its `package.json`.
- The Deployment exposes `containerPort` (8080 for every application) as `http`, and a `probes` port when liveness probes use another port (Lightship uses 9000).
- The Deployment pods and the Service selector both carry `app.kubernetes.io/component: server`.
- `replicaCount` is 2, and the pods prefer different nodes, so one restarting leaves the other serving. The pool is capped at one node, so losing that node still takes them all down. Before raising it, check the pooler's 300 client connections. The analytical queries that share the 3Gi Postgres are limited across all replicas, by `MAX_CONCURRENT_ANALYTICAL_QUERIES` in persistence. Raise a memory request only while everything still fits on one node: a pod that does not fit stays Pending, which stalls its rollout.
- A rollout starts one new pod and waits for its readiness before stopping an old one (`maxUnavailable: 0`), so a release that never becomes ready leaves the old pods serving. A stopping pod leaves the Service, then sleeps 65 seconds to finish its requests, past the 60-second limit on an analytical query. A PodDisruptionBudget makes a node drain evict one pod at a time.
- Old and new pods serve side by side during a rollout, and the first new pod migrates the database. So a migration must keep the running release working: add in one release, and drop or rename only in a later one.
- No container has a CPU limit, so each may use any CPU the node has idle. CPU requests share the node out when it is busy: Postgres requests a whole core, so it gets the most. Memory keeps its limits, since a node out of memory kills pods instead of slowing them.
- An API's memory limit is 1Gi over a 192Mi request. Node sizes its heap from the limit (about 268 MiB at 384Mi, 536 MiB at 1Gi) and aborts at the heap's end, so a crash there shows as exit code 134, not `OOMKilled`.

Each application owns its values: `projects/<domain>/<project>/infrastructure/helm-values.yaml` layers over this chart's `values/base.yaml`, next to the application's `docker-compose.yml`.

### kubernetes-job Chart

**Purpose**: Run one container image to completion as a Job, such as a CLI that fills its database, and leave nothing on disk. Use a Deployment for anything that serves requests continuously.

The chart is the smallest correct Job: the image (`image.tag` is required, so an empty tag fails the render with `image.tag is required (no release of <repository> yet)` instead of pulling `repository:`), `args`, `env`, `resources`, `backoffLimit`, `ttlSecondsAfterFinished`, and an optional `priorityClassName`. The pod runs as uid 10001 under the `RuntimeDefault` seccomp profile with a read-only root filesystem, no privilege escalation and all capabilities dropped, with an `emptyDir` at `/tmp`. `env` is rendered as a template, so an entry can read a value a run sets, such as `database`. `settings` maps more variable names to plain values, never templates, so a run can add one without restating the list. Both are readable by anyone who can read the Job, so a password stays a Secret reference in `env`.

Nothing installs this chart as a release: `ingest-data` and `copy-data` (`deployment/src/modules/helm-releases/modules/cluster-jobs`) render it and create the Job with `kubectl`, since a Job has nothing to upgrade and its release record would outlive it. Every Job of a project renders to one name, `<project>-cli-kubernetes-job`, so the API server itself refuses a second while one runs. Keep that name fixed: the lock rests on it.

**One Job runs at a time, whatever its project**, because two could use up the node's memory. The commands refuse to start while any Job with the chart's `app.kubernetes.io/name` label is unfinished. Two starts can both pass that check, so the pod also carries a required anti-affinity to that label in every namespace: the scheduler places one pod at a time, and the later one stays Pending until the first ends. `activeDeadlineSeconds` counts that wait. Keep the label fixed too: both rest on it.

**A Job requests 32Mi of memory, whatever it uses**, set once in the chart's `values/base.yaml`. Postgres, the sites and the operators reserve all but about 250Mi of the one node, and a pod asking for more than is left stays Pending and blocks every project's next Job and a resize of the Postgres volume. A release also needs 192Mi of that for a new API pod, which would evict a Job holding it. So never size the request from a measured peak: size the limit, which each project's values set. A Job borrows what it uses beyond the request, so it is the first pod killed when the node runs short, before Postgres or a site. This shows what is reserved:

```bash
kubectl describe nodes | grep -A 6 "Allocated resources"
```

Each CLI owns its values the same way, in `projects/<domain>/<project>-cli/infrastructure/helm-values.yaml`. How to start, follow and size a project's Job is in that CLI's own `AGENTS.md`: only what every Job shares belongs here.

**Chart tests**: `tests/*_test.yaml` holds helm-unittest suites, run by `nx run deployment:helm-test` over every chart that has a `tests/` folder.

**Terraform root**: `infrastructure/terraform` is the one root for all of this repository's infrastructure, in one state (`organizzolini.tfstate`); it replaces the former `openrouter`, `github`, `linode`, and `organizzolini` roots, so no root reads another's state and there is no apply order to keep. `main.tf` holds only the backend, exact provider pins, kubeconfig provider wiring, `import` blocks, and module calls (`modules/linode`, `modules/cloudflare`, `modules/openrouter`, `modules/github`, `modules/kubernetes`, `modules/cluster-reader`, and each deployed project's own Terraform folders). What it holds and how to run it are in the [README](README.md#the-cluster-in-the-terraform-root), and Key Files below maps each file. Its conventions:

- **Central root composes; platform and shared modules live under `terraform/modules/`, and each project keeps its own Terraform folders.** The root calls nested modules under `infrastructure/terraform/modules/<module>/` (`linode`, `cloudflare`, `github`, `openrouter`, `kubernetes`, `cluster-reader`, `database`, its nested `database/modules/image-pull-secret`, the `ghcr-pull` Secret in the namespace it is given, and `public-address`, a project's proxied CNAME and tunnel routes, which the root hands to `cloudflare` in order) and project-owned modules under `projects/<domain>/<project>/infrastructure/terraform/<module>/` (`main.tf`, `variables.tf`, `outputs.tf`, and a `tests/` folder of mock-provider tests): `postgres-backups-bucket` and `postgres-backups-secret` in persistence, `database` in caelundas-db, enumerrans-db, meanderaw-db and lexico-db, `push-key` in caelundas-api, the `caelundas-push` Secret its API signs push notifications with, and `address` in caelundas-web, enumerrans-web, lexico-web and meanderaw-web. The `database` and `address` folders call the shared module with their project's own values. `database` takes a `project` name and owns that project's namespace, which its `*-api`, `*-web` and `*-cli` share, the `ghcr-pull` Secret on the namespace's default service account, the `<project>_username` role's password and Secrets, and the read-only `<project>_reader` role's password and Secret, which only `organizzolini` holds. The root calls it once per deployed project, through that project's folder, so every database is set up the same way. `modules/kubernetes` calls `database`'s `image-pull-secret` again for `organizzolini`. Only the root pins exact provider versions; child modules declare compatible `~>` ranges so routine minor and patch provider upgrades touch only the root, while Dependabot's `group-by: dependency-name` keeps any major bump atomic across directories.
- **To add a deployed project**, give its `*-db` an `infrastructure/terraform/database/` folder and, if it has a public host, its `*-web` an `infrastructure/terraform/address/` folder, copied from a deployed project's with its own `project` and `hostname` in the copy and its test. In `main.tf`, call each (the address also needs `providers = { cloudflare = cloudflare }`, because the folder declares that provider to name its source), add its `ingress_rules` to `module.cloudflare`'s, and add its `namespace` and `reader_secret_name` to `module.cluster_reader`'s two lists. If its `*-cli` runs in the cluster, add it to the `project` options of `.github/workflows/copy-data.yml`. List each project in `implicitDependencies`, and add the name to the postgres chart's `projects`. Add the project to the root's test suite in `terraform/tests/` first, and afterwards to the lists of projects, namespaces and readers that this file and the [README](README.md#the-cluster-in-the-terraform-root) write out by hand. A new project needs no `moved` block.
- **`infrastructure` is `type:infrastructure`, not `type:package`, so it may depend on any project, applications included.** The `packages-do-not-depend-on-applications` codependix rule and its `@nx/enforce-module-boundaries` twin both select `type:package`, and an `allow` cannot exempt a source from a `forbid`; typing the project apart is how the owner's rule stays one tag instead of an exception list. Keep `implicitDependencies` listing every project that holds a module.
- A live resource that moves from the root into a module needs a `moved` block in the root, or a plan destroys and recreates it. Changing only the live `name` can do the same to what refers to it, because some providers then plan a new `id`: renaming an OpenRouter guardrail recreates its key assignment, which leaves the key without its cap meanwhile. Keep the live name, and read the plan comment for re-creates. The `terraform-format`, `terraform-validate`, `tflint`, and `trivy-config` targets, the CI and CD path filters, and Dependabot read `infrastructure/terraform/modules`, modules nested at `modules/*/modules/*`, and `projects/*/*/infrastructure/terraform`, and `infrastructure` depends on the projects that hold modules, so `nx affected` runs them when a module changes.
- The kubernetes and helm providers are configured from `module.linode.kubeconfig_base64` in `main.tf` and inherited by `modules/kubernetes` and the project modules, which order after the cluster through `module.linode.cluster_ready_id` (and `module.kubernetes.platform_namespace` for application database modules). The known caveats are in the README.
- `region` is the cluster's region and `object_storage_region` the buckets' (`us-iad-2`, whose S3 endpoint is `us-iad-18`). `affirmancy_key_hash` pins the OpenRouter key to import and skips the lookup by name, which a plan under a mock provider cannot make.
- The `argo-cd` chart has no ApplicationSet switch, so `modules/kubernetes/argocd-values.yaml` sets `applicationSet.replicas: 0`.
- Namespaces and secrets use `kubernetes_namespace_v1` and `kubernetes_secret_v1`, since the unsuffixed ones are deprecated in provider 3.x.
- New cloud-visible resources carry the `organizzolini_` address prefix and the `organizzolini-` label prefix.

**Terraform tests**: `tests/` holds the `terraform test` suites written in HCL, which run against `mock_provider` blocks, so they need no credentials. `nx run infrastructure:terraform-validate` initializes the root and each project module with `-backend=false`, validates it, and runs its tests when it has a `tests/` folder. A mock provider cannot import, so the root's suite overrides each imported resource.

**Read-only cluster access**: `modules/cluster-reader` creates the `cluster-reader` service account in `organizzolini`, whose kubeconfig goes to cloud agents ([README](README.md#read-only-access-for-agents) covers extracting and rotating it). It holds the built-in `view` role, reads cluster-scoped and operator resources, forwards ports in `organizzolini` and each deployed project's namespace, and reads each project's `<project>-postgres-reader` Secret, by name. The root passes those names from each project's `module.<project>_database`, and the module refuses an empty set, which RBAC would read as every Secret. Keep it that narrow:

- **The Postgres chart must not go back to in-tree `barmanObjectStore` backups.** Port forwarding reaches the CloudNativePG instance manager's unauthenticated `localhost:8010`, which returns the WAL storage credentials for that setup. Keep the Barman Cloud plugin.
- **The account starts nothing in the cluster.** Agents ingest and copy through [the workflows](README.md#start-a-workflow), so give it no `create` on Jobs.
- **A ConfigMap must never hold a secret.** `view` reads every ConfigMap in every namespace, and every Job's `settings`.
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

**Purpose**: The shared PostgreSQL cluster, owned by the persistence project at `projects/common/persistence/infrastructure/helm/postgres`, in the `organizzolini` namespace, as CloudNativePG resources: a `Cluster` (`postgres`, PostgreSQL 19 pinned to an exact minor), a managed role and `Database` per project database, a `Pooler` (`postgres-pooler-rw`, PgBouncer in transaction mode), and Barman Cloud backups (`ObjectStore` `postgres-backups` with 30-day retention, and a daily `ScheduledBackup` at 03:00 UTC).

- `projects` lists each project with its `databases`. Each project gets role `<name>_username` (password from the `<name>-postgres` Secret), the read-only role `<name>_reader` (password from `<name>-postgres-reader`), and each database a `Database` resource whose PostgreSQL name is `<name>_<database>`, owned by that role, with schema `<name>`. Every project's databases get DuckLake (pg_duckdb, pg_ducklake, and the `ducklake_superuser` grant), in the cluster and locally, so `sync --mode replace` or an import that drops and recreates tables fails for a table the target lacks: migrate the target first. Every project's role may schedule pg_cron jobs as itself (the `cron_scheduler` grant). Adding a project is adding a list entry, as with `POSTGRES_PROJECTS` in the local Compose file.
- The direct service is `postgres-rw`; the app and jobs address the pooler, `postgres-pooler-rw`.
- The volume uses the `linode-block-storage-retain` storage class, so deleting the `Cluster` keeps its data.
- pg_duckdb, pg_ducklake, pg_cron, and `cron_scheduler` are mounted as an image volume extension named `analytical`, from the persistence project's extension image at `image.tag`. Their settings come from the chart's `files/analytical.conf`.
- A `Database` resource creates the `cron` database (`cron.database_name`), where pg_cron keeps its jobs. The `cron_scheduler` extension there gives the role of the same name the scheduling grants, which a `Database` cannot declare. Never grant them to a project's role by hand.
- The chart needs the CloudNativePG operator and the Barman Cloud plugin CRDs, and the `postgres-backups`, `<name>-postgres`, `<name>-postgres-reader`, and `ghcr-pull` Secrets from the `organizzolini` Terraform root. The cluster pulls the extension image with `ghcr-pull`.

`tests/postgres_test.yaml` asserts on rendered YAML only, since the CRDs are not installed locally.

### postgres Runbooks

**Connect to the database**: forward the direct service and read the password from the `<project>-postgres` Secret:

```bash
kubectl port-forward -n organizzolini svc/postgres-rw 5433:5432
```

**Copy data between local and the cluster**: each `*-db` project has a `sync` target that forwards the cluster's database, moves the tables from `--source` to `--target`, and closes the forward afterwards. Each end is `local`, `production`, or `staging`. Run the `--dry-run` first. For a merge it runs the whole merge in one transaction and rolls it back, so it takes as long as the real run and holds the same locks; for a replace it checks the client tools and names the tables it would drop.

```bash
nx run <project>-db:sync -- --source local --target production --dry-run
nx run <project>-db:sync -- --source local --target production
nx run <project>-db:sync -- --source production --target local
```

The default `--mode merge` inserts the rows the target lacks and updates the ones that differ, deleting nothing, and the source always wins; `--mode replace` drops the tables and creates them again from the source. Use `--table` to move only some tables. Through the forward a merge moves about 6,000 rows a second, against 60,000 on one machine. Never start one, dry or real, while a release is deploying: a migration in the starting API waits for the merge's locks and blocks readers behind it, and a Postgres restart rolls the merge back. For millions of rows, rehearse against a restored copy of the target instead of a dry run. The target needs `kubectl` pointed at the cluster; the [persistence README](../projects/common/persistence/README.md#syncing-with-the-cluster) lists every option.

**Leave room for a replace**: `--mode replace` keeps the old tables until it commits, so the volume holds both copies, the index builds' temporary files, and the WAL not yet archived. Expect to need about twice the size of the project's database free. Check the free space, what holds the rest, and that WAL is archived:

```bash
kubectl exec -n organizzolini postgres-1 -c postgres -- df -h /var/lib/postgresql/data
kubectl exec -n organizzolini postgres-1 -c postgres -- du -sh /var/lib/postgresql/data/pgdata/pg_wal
kubectl exec -n organizzolini postgres-1 -c postgres -- psql -c "select datname, pg_size_pretty(pg_database_size(datname)) from pg_database order by pg_database_size(datname) desc" -c "select last_archived_time, last_failed_time, failed_count from pg_stat_archiver"
```

When archiving fails, Postgres keeps every WAL file, so fix the backups before growing the volume or syncing.

**Clear staging before a sync**: staging shares production's volume, and its rows can be drawn or synced again. Truncate the project's large tables there, naming together those that reference each other, which frees their space at once. For meanderaw:

```bash
kubectl exec -n organizzolini postgres-1 -c postgres -- psql -d meanderaw_staging -c "TRUNCATE TABLE meanderaw.meander_attributes, meanderaw.meanders"
```

Read the `-d` twice: nothing asks for confirmation, and `meanderaw_production` differs by one word.

**Grow the volume**: raise `cluster.storage.size` in the chart's values and its test. A volume never shrinks. Argo CD applies the new size, but Linode expands only a detached volume, so Postgres must stop for it, which takes every project's database down for about four minutes. Nothing does that on its own. Do it before the volume fills: CloudNativePG stops only a healthy cluster, and a full volume makes it unhealthy.

Pick a quiet time, away from the daily backup at 03:00 UTC, with no sync, Job or backup running, and start none until the end:

```bash
kubectl get jobs --all-namespaces # none still running
kubectl get backups.postgresql.cnpg.io -n organizzolini # none still running
kubectl get pvc postgres-1 -n organizzolini -o jsonpath='{.spec.resources.requests.storage}{"\n"}' # the new size
volume=$(kubectl get pvc postgres-1 -n organizzolini -o jsonpath='{.spec.volumeName}')
kubectl annotate cluster postgres -n organizzolini --overwrite cnpg.io/hibernation=on
kubectl wait --for=delete pod/postgres-1 -n organizzolini --timeout=10m
kubectl get volumeattachments | grep "$volume" # repeat until it prints nothing: the volume has detached
kubectl get pv "$volume" --watch # until CAPACITY is the new size
kubectl annotate cluster postgres -n organizzolini --overwrite cnpg.io/hibernation=off
kubectl exec -n organizzolini postgres-1 -c postgres -- df -h /var/lib/postgresql/data # once the pod is ready
```

Never skip the wait for the detachment: a volume that stays attached keeps showing its node the old size. `df` shows a little less than the new size, 94.3 GiB of 96. If the capacity does not change within 15 minutes, `kubectl describe pvc postgres-1 -n organizzolini` says why. Turning hibernation off starts Postgres at the old size, with its data intact.

**Copy between staging and production** inside the cluster with `copy-data`, or the workflow of that name, which needs no forward. The [README](README.md#ingest-and-copy-data-in-the-cluster) covers it. `nx run <project>-db:sync -- --source staging --target production` does the same over one forward, with the project's write login.

A project whose data must not be merged says so in its CLI's `AGENTS.md`, and is filled by running its Job there instead.

**Expect a restart**: the cluster has one instance, so a restart takes every project's database down for about three minutes. Most of that is the shutdown waiting for open connections to close, up to CloudNativePG's default `smartShutdownTimeout` of 180 seconds. Two changes cause one, and a pull request with both restarts Postgres twice:

- A setting whose `context` in `pg_settings` is `postmaster`, such as the preload list or `cron.use_background_workers`. Argo CD applies it when the pull request merges, before the release builds any image. Other settings only reload.
- A new `image.tag`, which the release commit writes only when what goes into the extension image changed: the `inputs` of persistence's `docker` target (its Dockerfile, `trust-ca-bundle.sh`, `cron-scheduler`, and the Compose file that builds it). Other persistence releases leave the tag, so Postgres keeps running.

Merge such a change away from the daily backup at 03:00 UTC, and say in the pull request's rollout steps how many restarts to expect.

**Upgrade the PostgreSQL major version**: CloudNativePG runs `pg_upgrade` in place when the server image's major changes, which every project's database is down for. `pg_upgrade` cannot carry DuckLake tables, so [`upgrade-postgres-major.sh`](../projects/common/persistence/scripts/upgrade-postgres-major.sh) drops them first and builds them again after. They are copies, so nothing is lost, but every page that reads them fails from `prepare` until the ingest after `finish`.

Pick a time away from the daily backup at 03:00 UTC, with no sync or Job running. Stop Argo CD **before** the pull request merges: it would apply the new server image at once and the matching extension image only after the release, and the two must change together.

```bash
kubectl scale statefulset argocd-application-controller -n argocd --replicas=0
```

Merge, wait for the release commit that writes the new `image.tag`, and pull `main`. Then, from the repository root:

```bash
projects/common/persistence/scripts/upgrade-postgres-major.sh prepare
projects/common/persistence/scripts/upgrade-postgres-major.sh switch
kubectl scale statefulset argocd-application-controller -n argocd --replicas=1
projects/common/persistence/scripts/upgrade-postgres-major.sh finish
```

- `prepare` takes a backup, pauses the pg_cron jobs, and drops the DuckLake tables, keeping the statements that rebuild them in each database's `major_upgrade` schema.
- `switch` restarts Postgres without the DuckDB libraries, then upgrades it. It gives up waiting after a while and says what it was waiting for; run it again to go on. Starting Argo CD loads the libraries again, a third restart, and `finish` refuses to run before it.
- `finish` rebuilds the tables, restarts the jobs, gathers statistics, and takes the new major's first backup. The next minute's ingest fills the tables.
- When `pg_upgrade` warns about an index, reindex it after `finish`. For 18 to 19 that is `reindex index concurrently lexico.translations_data_trigram_index` in `lexico_production` and `lexico_staging`.

Every step can run again after a failure.

**Going back**: the chart on `main` must name the old version before Argo CD starts again, or it starts the upgrade itself. Revert the pull request and wait for the revert's own release commit, since the release, not the pull request, writes the `image.tag` of the matching extension image.

- After `prepare` alone, revert, start Argo CD, and run `finish`.
- When `switch` fails, read the upgrade Job's log first. If it stopped before `Linking user relation files`, the old data is whole: run `rollback`, then the steps above. After that line the old data files are no longer safe to start, so restore the backup.
- Once `switch` succeeds only the backup `prepare` took is left, and later writes are lost. Restore it into a new `Cluster` that recovers from the folder `postgres` (the `serverName` of every backup before 19) and archives to a new, unused `serverName`.

Each major keeps its backups in its own folder of the bucket, `backup.serverName`, since a restore cannot cross majors. The retention policy no longer reaches the old folder, so delete that by hand once 30 days have passed.

**Rehearse a restore**: bootstrap a throwaway `Cluster` from `postgres-backups`, under the chart's `backup.serverName`, with a `recoveryTarget` and the live cluster's preload list, extension image, parameters, and `ghcr-pull` pull secret, check the row counts against the live cluster, then delete it. Never restore over `postgres`.

### argocd Chart

**Purpose**: The Argo CD app-of-apps tree (this repository's `helm/argocd` chart, not the upstream `argo-cd` chart that Terraform installs as the `argocd` release). Each `applications` entry renders one `Application` in the `argocd` namespace, ordered by `argocd.argoproj.io/sync-wave` (0 cert-manager, 1 cloudnative-pg, 2 plugin-barman-cloud, 3 postgres, 4 cloudflared, 5 the applications). The chart also renders the `batch-low` PriorityClass (value -10, `preemptionPolicy: Never`, not global), which batch Jobs use.

- Upstream entries (`chart`) pin an exact `version`, never a range. `cert-manager` installs its CRDs through a Helm parameter and uses `ServerSideApply=true`; the two operator namespaces set `CreateNamespace=true`.
- Repository entries (`path`) take `valueFiles` relative to the chart path; an entry starting with `$values/` is a path in the repository (a project's own `helm-values.yaml`), which makes the Application multi-source with a `ref: values` source (Argo CD 2.6 or later; the pinned chart installs 3.x). `organizzolini` and the projects' namespaces come from Terraform, so their apps do not set `CreateNamespace`.
- Every Application auto-syncs with `prune` and `selfHeal`, retries with backoff, and sets `SkipDryRunOnMissingResource=true`.
- The root `Application` created by the `organizzolini` Terraform root points at this chart's path.

`tests/applications_test.yaml` asserts on rendered YAML: the wave order, exact upstream pins, automated sync, dry-run skipping, the applications' values, and the PriorityClass.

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

Time requests there too, before calling a speed target met: the shared node is several times slower than a laptop. A request that took under 0.2 seconds locally has taken up to 1.0 second in production.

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

## Troubleshooting

- **Job stuck in `Pending`** — inspect with `kubectl describe job <name>`, then the pod. Usual causes are an image pull failure against GHCR or `Insufficient memory` in the pod's events: compare its request with what the node has unreserved. `didn't match pod anti-affinity rules` means another project's Job is running, and this one starts when that ends.
- **`exec format error`** — the image was built for arm64. Rebuild with `--platform linux/amd64`.

## Key Files

- `../.github/workflows/<project>-cli.yml`: On-demand workflow that starts a CLI's Job through `ingest-data`
- [helm/kubernetes-job/templates/job.yaml](helm/kubernetes-job/templates/job.yaml): Job template
- [helm/kubernetes-job/templates/\_helpers.tpl](helm/kubernetes-job/templates/_helpers.tpl): Helpers
- [terraform/main.tf](terraform/main.tf): Backend, exact provider pins, kubeconfig provider wiring, imports, and module calls
- [terraform/moved.tf](terraform/moved.tf): Where resources that changed address moved to
- [terraform/outputs.tf](terraform/outputs.tf) and [terraform/variables.tf](terraform/variables.tf): Root outputs and variables
- [terraform/modules/](terraform/modules/): Nested platform child modules (`cloudflare`, `cluster-reader`, `database` with its nested `image-pull-secret`, `github`, `kubernetes`, `linode`, `openrouter`, `public-address`)
