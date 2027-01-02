-- Records how to rebuild one database's DuckLake tables, then drops them and the
-- DuckDB extensions. Safe to run again after a failure.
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
