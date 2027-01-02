#!/bin/bash
#
# Upgrades the live cluster to the PostgreSQL major version in the checked-out
# chart. pg_upgrade cannot carry DuckLake tables or run beside pg_ducklake's
# worker, so `prepare` records and drops them, `switch` changes the server and
# extension images together, and `finish` builds them again. The ordinary
# tables they copy are never touched.
#
# `rollback` undoes a switch whose pg_upgrade failed.
#
# Usage: upgrade-postgres-major.sh <prepare|switch|rollback|finish>
# The runbook in infrastructure/AGENTS.md says what goes before and between.

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

readonly NAMESPACE=organizzolini
readonly CLUSTER=postgres
readonly CHART=infrastructure/helm/postgres
readonly BEFORE=$HOME/postgres-before-upgrade.json

# Runs psql in the primary's pod as the superuser, on the database named first.
query() {
  local database=$1
  shift
  kubectl exec -i -n "$NAMESPACE" "$CLUSTER-1" -c postgres -- \
    psql -X -q -v ON_ERROR_STOP=1 -d "$database" "$@"
}

# Every database but pg_cron's and the templates.
project_databases() {
  query postgres -At -c "select datname from pg_database where datallowconn and datname not in ('cron', 'postgres', 'template1') order by 1" </dev/null
}

live() {
  kubectl get cluster "$CLUSTER" -n "$NAMESPACE" -o jsonpath="$1"
}

# The chart's cluster as JSON, as Argo CD would render it.
rendered_cluster() {
  helm template postgres "$CHART" --namespace "$NAMESPACE" --values "$CHART/values/base.yaml" \
    --values "${IMAGE_VALUES:-infrastructure/helm-values.yaml}" --show-only templates/cluster.yaml |
    kubectl create --dry-run=client -o json -f -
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
  kubectl wait "backup.postgresql.cnpg.io/$name" -n "$NAMESPACE" --for=jsonpath='{.status.phase}'=completed --timeout=60m
}

# Argo CD would undo `switch` halfway, so its controller must be stopped.
require_argocd_stopped() {
  local pods
  pods=$(kubectl get pods -n argocd -l app.kubernetes.io/name=argocd-application-controller -o name)
  if [[ -n "$pods" ]]; then
    echo "Argo CD is running. Stop it first, as the runbook says." >&2
    exit 1
  fi
}

prepare() {
  require_argocd_stopped
  back_up before-upgrade

  query cron <<'SQL'
create table if not exists public.major_upgrade_jobs as select jobid from cron.job where active;
update cron.job set active = false;
SQL

  local database
  for database in $(project_databases); do
    echo "Recording and dropping the DuckLake tables of $database"
    query "$database" <<'SQL'
set client_min_messages = warning;
begin;
set local lock_timeout = '30s';
create schema if not exists major_upgrade;
create table if not exists major_upgrade.statements (
  position bigint generated always as identity primary key, role name not null, statement text not null
);
do $prepare$
declare
  lake record;
begin
  if not exists (select from pg_extension where extname = 'pg_ducklake') then return; end if;
  if exists (select from ducklake.ducklake_metadata where scope is not null) then
    raise exception 'A DuckLake option is set for one table or schema, which this script does not record';
  end if;

  insert into major_upgrade.statements (role, statement) values
    (session_user, 'create extension if not exists pg_duckdb'),
    (session_user, 'create extension if not exists pg_ducklake');

  insert into major_upgrade.statements (role, statement)
  select session_user, format('call ducklake.set_option(%L, %s)', key, case
      when key = 'parquet_version' then ltrim(value, 'V')
      when value ~ '^\d+$' then value
      else quote_literal(value)
    end)
  from ducklake.ducklake_metadata
  where key not in ('created_by', 'data_path', 'encrypted', 'version')
  order by key;

  for lake in
    select c.oid, format('%I.%I', n.nspname, c.relname) as relation, pg_get_userbyid(c.relowner) as owner, c.relacl, t.table_id
    from pg_class as c
    join pg_am as a on a.oid = c.relam
    join pg_namespace as n on n.oid = c.relnamespace
    left join (
      ducklake.ducklake_table as t
      join ducklake.ducklake_schema as s on s.schema_id = t.schema_id and s.end_snapshot is null
    ) on t.table_name = c.relname and s.schema_name = n.nspname and t.end_snapshot is null
    where a.amname = 'ducklake'
    order by 2
  loop
    if lake.table_id is null then raise exception '% is not in the DuckLake catalog', lake.relation; end if;
    if lake.relacl is not null then raise exception '% has grants, which this script does not record', lake.relation; end if;

    insert into major_upgrade.statements (role, statement)
    select lake.owner, format('create table %s (%s) using ducklake', lake.relation,
      string_agg(concat_ws(' ', quote_ident(attname), format_type(atttypid, atttypmod),
        case when attnotnull then 'not null' end, 'default ' || pg_get_expr(d.adbin, d.adrelid)), ', ' order by attnum))
    from pg_attribute
    left join pg_attrdef as d on d.adrelid = attrelid and d.adnum = attnum
    where attrelid = lake.oid and attnum > 0 and not attisdropped;

    insert into major_upgrade.statements (role, statement)
    select lake.owner, format('call ducklake.set_partition(%L::regclass, %s)', lake.relation,
      string_agg(quote_literal(case p.transform
        when 'identity' then quote_ident(k.column_name)
        else format('%s(%I)', p.transform, k.column_name)
      end), ', ' order by p.partition_key_index))
    from ducklake.ducklake_partition_info as i
    join ducklake.ducklake_partition_column as p using (partition_id, table_id)
    join ducklake.ducklake_column as k
      on k.table_id = p.table_id and k.column_id = p.column_id and k.end_snapshot is null
    where i.table_id = lake.table_id and i.end_snapshot is null
    having count(*) > 0;

    insert into major_upgrade.statements (role, statement)
    select lake.owner, format('call ducklake.set_sort(%L::regclass, %s)', lake.relation,
      string_agg(quote_literal(format('%s %s NULLS %s', e.expression, e.sort_direction, split_part(e.null_order, '_', 2))),
        ', ' order by e.sort_key_index))
    from ducklake.ducklake_sort_info as i
    join ducklake.ducklake_sort_expression as e using (sort_id, table_id)
    where i.table_id = lake.table_id and i.end_snapshot is null
    having count(*) > 0;

    execute format('drop table %s', lake.relation);
  end loop;

  -- The ingest job skips a schema nothing has marked as changed, which would
  -- leave the new tables empty while every run reports success.
  insert into major_upgrade.statements (role, statement)
  select pg_get_userbyid(c.relowner), format('insert into %I.ingest_changes default values', n.nspname)
  from pg_class as c
  join pg_namespace as n on n.oid = c.relnamespace
  where c.relname = 'ingest_changes' and c.relkind = 'r';
end
$prepare$;
commit;

-- Apart from the drops above: DuckLake writes its catalog as their transaction
-- commits, so the catalog must still be there.
begin;
set local lock_timeout = '30s';
do $buffers$
declare
  buffer text;
begin
  -- DuckLake's own row buffers, which the extension creates but does not own.
  -- Named rather than dropped with cascade, so anything else stops the drop.
  for buffer in
    select format('%I.%I', schemaname, tablename) from pg_tables
    where schemaname = 'ducklake' and tablename ~ '^ducklake_inlined_(data|delete)_[0-9_]+$'
  loop
    execute format('drop table %s', buffer);
  end loop;
end
$buffers$;
drop extension if exists pg_ducklake;
drop extension if exists pg_duckdb;
commit;
SQL
  done

  # The dropped tables' files, which nothing else would ever delete.
  kubectl exec -n "$NAMESPACE" "$CLUSTER-1" -c postgres -- sh -c 'rm -rf /var/lib/postgresql/data/ducklake/*'
}

switch() {
  require_argocd_stopped

  local database cluster
  for database in $(project_databases); do
    if [[ -n "$(query "$database" -At -c "select extname from pg_extension where extname in ('pg_duckdb', 'pg_ducklake')" </dev/null)" ]]; then
      echo "$database still has the DuckDB extensions. Run prepare first." >&2
      exit 1
    fi
  done

  cluster=$(rendered_cluster)
  # An extension built for one major version stops the other's server starting.
  if [[ "$(jq -r .spec.imageName <<<"$cluster")" == "$(live '{.spec.imageName}')" ]] ||
    [[ "$(jq -r '.spec.postgresql.extensions[0].image.reference' <<<"$cluster")" == "$(live '{.spec.postgresql.extensions[0].image.reference}')" ]]; then
    echo "The checkout must name a new server image and a new extension image. Pull main once the release has written its tag." >&2
    exit 1
  fi

  kubectl get cluster "$CLUSTER" -n "$NAMESPACE" -o json | jq '{spec: {
    imageName: .spec.imageName, plugins: .spec.plugins, postgresql: (.spec.postgresql | {extensions, shared_preload_libraries})
  }}' >"$BEFORE"

  kubectl patch cluster "$CLUSTER" -n "$NAMESPACE" --type merge --patch "$(jq -c '{spec: {
    imageName: .spec.imageName,
    plugins: .spec.plugins,
    postgresql: {
      extensions: .spec.postgresql.extensions,
      shared_preload_libraries: (.spec.postgresql.shared_preload_libraries - ["pg_duckdb", "pg_ducklake"])
    }
  }}' <<<"$cluster")"

  echo "Upgrading. Follow it with: kubectl logs -n $NAMESPACE -f job/$CLUSTER-1-major-upgrade"
  # Not `status.image`, which names the new image before the data is upgraded.
  until [[ "$(live '{.status.pgDataImageInfo.image}')" == "$(jq -r .spec.imageName <<<"$cluster")" && "$(live '{.status.phase}')" == "Cluster in healthy state" ]]; do
    if [[ "$(kubectl get jobs -n "$NAMESPACE" "$CLUSTER-1-major-upgrade" -o jsonpath='{.status.failed}' 2>/dev/null)" -gt 0 ]]; then
      echo "pg_upgrade failed, and the old data is untouched. Run rollback." >&2
      exit 1
    fi
    sleep 5
  done
  query postgres -At -c "select version()" </dev/null
}

rollback() {
  require_argocd_stopped
  if [[ "$(live '{.status.pgDataImageInfo.image}')" != "$(jq -r .spec.imageName "$BEFORE")" ]]; then
    echo "The data is already upgraded, so there is nothing to roll back to but a backup." >&2
    exit 1
  fi
  kubectl patch cluster "$CLUSTER" -n "$NAMESPACE" --type merge --patch-file "$BEFORE"
  kubectl delete job "$CLUSTER-1-major-upgrade" -n "$NAMESPACE" --ignore-not-found
  kubectl wait "cluster.postgresql.cnpg.io/$CLUSTER" -n "$NAMESPACE" --for=jsonpath='{.status.phase}'='Cluster in healthy state' --timeout=10m
}

finish() {
  local database
  if [[ "$(query postgres -At -c "show shared_preload_libraries" </dev/null)" != *pg_ducklake* ]]; then
    echo "pg_ducklake is not preloaded yet. Start Argo CD and wait for Postgres to restart." >&2
    exit 1
  fi

  for database in $(project_databases); do
    echo "Rebuilding the DuckLake tables of $database"
    query "$database" <<'SQL'
set client_min_messages = warning;
select format('set role %I; %s; reset role', role, statement) from major_upgrade.statements order by position \gexec
drop schema major_upgrade cascade;
SQL
  done

  query cron <<'SQL'
update cron.job set active = true where jobid in (select jobid from public.major_upgrade_jobs);
drop table public.major_upgrade_jobs;
SQL
  kubectl exec -n "$NAMESPACE" "$CLUSTER-1" -c postgres -- vacuumdb --all --analyze-only --jobs 2
  back_up after-upgrade
}

case "${1:-}" in
  prepare | switch | rollback | finish) "$1" ;;
  *)
    echo "Usage: $0 <prepare|switch|rollback|finish>" >&2
    exit 1
    ;;
esac
