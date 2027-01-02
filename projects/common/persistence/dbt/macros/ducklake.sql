{#-
  Stores a model as a DuckLake table, which dbt's Postgres adapter cannot do itself.
  Config, under meta:
    partition_by, sort_by: lists of expressions
    batches: a query listing the instants each batch runs from and to, which in_batch()
      compares in the model. A model too large for the memory cap is then built a part
      at a time, still in the one transaction.

  Rows are replaced by delete and insert, so readers keep the former rows until the
  commit and never wait. A changed column name, or --full-refresh, rebuilds the table,
  and readers then wait. A changed type, partition or sort needs --full-refresh.

  The transaction is explicit: dbt v2's Postgres adapter commits each statement alone,
  and a reader would find the table empty between the two.
-#}
{% materialization ducklake, adapter = "postgres" %}
    {#- v2 leaves a failed model's transaction open, which would fail this one too. -#}
    {% do run_query("rollback") %}

    {%- set settings = config.get("meta", {}) -%}
    {%- set target_relation = this.incorporate(type="table") -%}
    {%- set existing = load_relation(this) -%}

    {{ run_hooks(pre_hooks) }}
    {% do run_query(ducklake_session()) %}
    {#- Each run leaves the former files behind. They go a run after they expire, so a
        reader has ten minutes to finish, as in AnalyticalIngestService. -#}
    {% for statement in [
        "CALL ducklake_cleanup_old_files(''pgducklake'', cleanup_all => true)",
        "CALL ducklake_expire_snapshots(''pgducklake'', older_than => now() - INTERVAL ''10 minutes'')",
    ] %}
        {% do run_query("select ducklake.raw_query('" ~ statement ~ "')") %}
    {% endfor %}
    {% do run_query("begin") %}
    {#- One build of a table at a time. -#}
    {% do run_query("select pg_advisory_xact_lock(hashtext('" ~ target_relation ~ "'))") %}

    {#- The model's columns, the same in every batch. -#}
    {%- set shape = sql | replace("__from__", "infinity") | replace("__to__", "infinity") -%}
    {%- set rebuild = existing is none or flags.FULL_REFRESH -%}
    {%- if not rebuild -%}
        {%- set former = (
            adapter.get_columns_in_relation(existing) | map(attribute="name") | list
        ) -%}
        {%- set rebuild = former != (get_columns_in_query(shape) | list) -%}
    {%- endif -%}

    {% if rebuild %}
        {% do run_query("drop table if exists " ~ target_relation) %}
        {% do run_query(
            "create table "
            ~ target_relation
            ~ " using ducklake as select * from ("
            ~ shape
            ~ ") as model limit 0"
        ) %}
        {% for procedure, keys in [
            ("set_partition", settings.get("partition_by")),
            ("set_sort", settings.get("sort_by")),
        ] if keys %}
            {% do run_query(
                "call ducklake."
                ~ procedure
                ~ "('"
                ~ target_relation
                ~ "'::regclass, '"
                ~ keys
                | join("', '") ~ "')"
            ) %}
        {% endfor %}
    {% else %} {% do run_query("delete from " ~ target_relation) %}
    {% endif %}

    {%- set batches = run_query(settings.batches).rows if settings.batches else [] -%}
    {#- Without batches, or rows to batch, one covers everything. -#}
    {%- if batches | length == 0 -%} {%- set batches = [("-infinity", "infinity")] -%} {%- endif -%}
    {% for batch in batches %}
        {% call statement("main") %}
            insert into {{ target_relation }}
            {{ sql | replace("__from__", batch[0]) | replace("__to__", batch[1]) }}
        {% endcall %}
    {% endfor %}
    {% do run_query("commit") %}

    {{ run_hooks(post_hooks) }}
    {{ return({"relations": [target_relation]}) }}
{% endmaterialization %}

{#- True for an instant in the current batch. A plain comparison, so files are skipped. -#}
{% macro in_batch(instant) -%}
    {{ instant }} >= timestamptz '__from__' and {{ instant }} < timestamptz '__to__'
{%- endmacro %}

{#- Caps this session's DuckLake memory and lets it spill, as AnalyticalIngestService does.
    Quoted with apostrophes, since dbt v2 cuts a $$ block at its first semicolon. -#}
{% macro ducklake_session() %}
    do '
    declare
        spill text;
    begin
        perform ducklake.raw_query(format(''SET memory_limit = %L'', current_setting(''duckdb.max_memory'')));
        select configured[''directory'']::text into spill
        from ducklake.query(''SELECT current_setting(''''temp_directory'''') AS directory'') as configured;
        if coalesce(spill, '''') = '''' then
            perform ducklake.raw_query(
                format(''SET temp_directory = %L'', current_setting(''ducklake.default_table_path'') || ''/.spill'')
            );
        end if;
    end
    '
{% endmacro %}
