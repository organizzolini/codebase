#!/bin/bash
#
# Upgrades the live cluster to the checked-out chart's PostgreSQL major version.
# Every step can run again after a failure. Follow the runbook in
# infrastructure/AGENTS.md.
#
# Usage: upgrade-postgres-major.sh <prepare|switch|rollback|finish>

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

readonly NAMESPACE=organizzolini
readonly CLUSTER=postgres
readonly CHART=infrastructure/helm/postgres
readonly SQL=scripts/upgrade-postgres-major
readonly BEFORE=$HOME/postgres-before-upgrade.json

fail() {
  echo "$*" >&2
  exit 1
}

# Runs psql in the primary's pod as the superuser, on the database named first.
query() {
  local database=$1
  shift
  kubectl exec -i -n "$NAMESPACE" "$CLUSTER-1" -c postgres -- \
    psql -X -q -v ON_ERROR_STOP=1 -d "$database" "$@"
}

# One value, without reading the caller's input.
value() {
  query "$1" -At -c "$2" </dev/null
}

live() {
  kubectl get cluster "$CLUSTER" -n "$NAMESPACE" -o jsonpath="$1"
}

# Sets `databases`. An assignment, unlike a loop's word list, stops on failure.
find_databases() {
  databases=$(value postgres "select datname from pg_database where datallowconn and datname not in ('cron', 'postgres', 'template1') order by 1")
  [[ -n "$databases" ]] || fail "Found no databases."
}

# Repeats a check for up to the given minutes, then shows what the cluster is doing.
wait_for() {
  local deadline=$((SECONDS + $1 * 60)) goal=$2
  shift 2
  until "$@"; do
    if ((SECONDS > deadline)); then
      kubectl get cluster,pods,jobs -n "$NAMESPACE" >&2 || true
      fail "Still waiting for $goal. Find out why, then run this step again to go on waiting."
    fi
    sleep 5
  done
}

healthy() {
  [[ "$(live '{.status.phase}')" == "Cluster in healthy state" ]]
}

# The chart's cluster as JSON, as Argo CD would render it.
rendered_cluster() {
  helm template postgres "$CHART" --namespace "$NAMESPACE" --values "$CHART/values/base.yaml" \
    --values "${IMAGE_VALUES:-infrastructure/helm-values.yaml}" --show-only templates/cluster.yaml |
    kubectl create --dry-run=client -o json -f -
}

backup_ended() {
  local phase
  phase=$(kubectl get "backup.postgresql.cnpg.io/$1" -n "$NAMESPACE" -o jsonpath='{.status.phase}')
  [[ "$phase" != failed ]] || fail "The backup $1 failed: $(kubectl get "backup.postgresql.cnpg.io/$1" -n "$NAMESPACE" -o jsonpath='{.status.error}')"
  [[ "$phase" == completed ]]
}

back_up() {
  local name
  name="$CLUSTER-$1-$(date -u +%Y%m%d%H%M%S)"
  kubectl create -f - <<YAML
apiVersion: postgresql.cnpg.io/v1
kind: Backup
metadata:
  name: $name
  namespace: $NAMESPACE
spec:
  cluster:
    name: $CLUSTER
  method: plugin
  pluginConfiguration:
    name: barman-cloud.cloudnative-pg.io
YAML
  wait_for 60 "the backup $name" backup_ended "$name"
}

# Argo CD would undo a step halfway, so its controller must be stopped.
require_argocd_stopped() {
  local pods
  pods=$(kubectl get pods -n argocd -l app.kubernetes.io/name=argocd-application-controller -o name)
  [[ -z "$pods" ]] || fail "Argo CD is running. Stop it first, as the runbook says."
}

prepare() {
  local database databases
  require_argocd_stopped
  find_databases
  back_up before-upgrade

  query cron <<'SQL'
create table if not exists public.major_upgrade_jobs as select jobid from cron.job where active;
update cron.job set active = false;
SQL

  for database in $databases; do
    echo "Recording and dropping the DuckLake tables of $database"
    query "$database" <"$SQL/prepare.sql"
  done

  # The dropped tables' files, which nothing else would ever delete.
  kubectl exec -n "$NAMESPACE" "$CLUSTER-1" -c postgres -- sh -c 'rm -rf /var/lib/postgresql/data/ducklake/*'
}

duckdb_unloaded() {
  local libraries
  libraries=$(value postgres "show shared_preload_libraries" 2>/dev/null) || return 1
  [[ "$libraries" != *duck* ]] && healthy
}

# Not `status.image`, which names the new image before the data is upgraded.
upgraded() {
  if [[ "$(kubectl get jobs -n "$NAMESPACE" "$CLUSTER-1-major-upgrade" -o jsonpath='{.status.failed}' 2>/dev/null)" -gt 0 ]]; then
    fail "pg_upgrade failed. Read its log before rollback, as the runbook says: kubectl logs -n $NAMESPACE job/$CLUSTER-1-major-upgrade"
  fi
  [[ "$(live '{.status.pgDataImageInfo.image}')" == "$1" ]] && healthy
}

switch() {
  local cluster database databases found image extension
  require_argocd_stopped
  cluster=$(rendered_cluster)
  image=$(jq -r .spec.imageName <<<"$cluster")
  extension=$(jq -r '.spec.postgresql.extensions[0].image.reference' <<<"$cluster")

  if [[ "$(live '{.spec.imageName}')" != "$image" ]]; then
    # An extension built for one major version stops the other's server starting.
    [[ "$(live '{.spec.postgresql.extensions[0].image.reference}')" != "$extension" ]] ||
      fail "The checkout names a new server image but the old extension image. Pull main once the release has written its tag."

    find_databases
    for database in $databases; do
      found=$(value "$database" "select extname from pg_extension where extname in ('pg_duckdb', 'pg_ducklake')")
      [[ -z "$found" ]] || fail "$database still has the DuckDB extensions. Run prepare first."
    done

    # Unloaded in a restart of its own: the old server writes its settings file,
    # and pg_upgrade starts that server again with whatever the file says.
    if [[ "$(live '{.spec.postgresql.shared_preload_libraries}')" == *duck* ]]; then
      kubectl get cluster "$CLUSTER" -n "$NAMESPACE" -o json | jq '{spec: {
        imageName: .spec.imageName, plugins: .spec.plugins, postgresql: (.spec.postgresql | {extensions, shared_preload_libraries})
      }}' >"$BEFORE"
      kubectl patch cluster "$CLUSTER" -n "$NAMESPACE" --type merge --patch "$(jq -c '{spec: {postgresql: {
        shared_preload_libraries: (.spec.postgresql.shared_preload_libraries - ["pg_duckdb", "pg_ducklake"])
      }}}' "$BEFORE")"
    fi
    wait_for 15 "Postgres to restart without DuckDB" duckdb_unloaded

    kubectl patch cluster "$CLUSTER" -n "$NAMESPACE" --type merge --patch "$(jq -c '{spec: {
      imageName: .spec.imageName, plugins: .spec.plugins, postgresql: {extensions: .spec.postgresql.extensions}
    }}' <<<"$cluster")"
  fi

  echo "Upgrading. Follow it with: kubectl logs -n $NAMESPACE -f job/$CLUSTER-1-major-upgrade"
  wait_for 30 "the upgrade to $image" upgraded "$image"
  value postgres "select version()"
}

rollback() {
  local image
  require_argocd_stopped
  image=$(jq -r .spec.imageName "$BEFORE")
  [[ "$(live '{.status.pgDataImageInfo.image}')" == "$image" ]] ||
    fail "The data is already upgraded, so only a backup can go back."
  [[ -z "$(kubectl get jobs -n "$NAMESPACE" "$CLUSTER-1-major-upgrade" --ignore-not-found -o jsonpath='{.status.active}')" ]] ||
    fail "pg_upgrade is still running. Stopping it could damage the data."

  kubectl patch cluster "$CLUSTER" -n "$NAMESPACE" --type merge --patch-file "$BEFORE"
  kubectl delete job "$CLUSTER-1-major-upgrade" -n "$NAMESPACE" --ignore-not-found
  wait_for 15 "Postgres to start on $image" duckdb_loaded
}

duckdb_loaded() {
  local libraries
  libraries=$(value postgres "show shared_preload_libraries" 2>/dev/null) || return 1
  [[ "$libraries" == *pg_ducklake* ]] && healthy
}

finish() {
  local database databases found
  duckdb_loaded || fail "pg_ducklake is not loaded yet. Start Argo CD and wait for Postgres to restart."
  find_databases

  for database in $databases; do
    found=$(value "$database" "select to_regclass('major_upgrade.statements')")
    if [[ -n "$found" ]]; then
      echo "Rebuilding the DuckLake tables of $database"
      query "$database" <"$SQL/rebuild.sql"
    fi
  done

  found=$(value cron "select to_regclass('public.major_upgrade_jobs')")
  if [[ -n "$found" ]]; then
    query cron <<'SQL'
update cron.job set active = true where jobid in (select jobid from public.major_upgrade_jobs);
drop table public.major_upgrade_jobs;
SQL
  fi
  kubectl exec -n "$NAMESPACE" "$CLUSTER-1" -c postgres -- vacuumdb --all --analyze-only --jobs 2
  back_up after-upgrade
}

case "${1:-}" in
  prepare | switch | rollback | finish) "$1" ;;
  *) fail "Usage: $0 <prepare|switch|rollback|finish>" ;;
esac
