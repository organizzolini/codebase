{#-
  Stores a model as a DuckLake table, which dbt-postgres cannot do itself.
  Config, under meta: partition_by and sort_by, lists of expressions; append, to add rows
  rather than replace them.

  Rows are replaced by delete and insert in one transaction, so readers keep the
  former rows until the commit and never wait. A changed column list, or
  --full-refresh, rebuilds the table, which does make readers wait. An appended
  table holds history no run can recompute, so neither ever rebuilds it.
-#}
{% materialization ducklake, adapter='postgres' %}
    {#- dbt v2 refuses custom keys anywhere but in meta. -#}
    {%- set settings = config.get('meta', {}) -%}
    {%- set append = settings.get('append', false) -%}
    {%- set target_relation = this.incorporate(type='table') -%}
    {%- set existing = load_relation(this) -%}

    {{ run_hooks(pre_hooks, inside_transaction=False) }}
    {{ run_hooks(pre_hooks, inside_transaction=True) }}

    {#- One build of a table at a time, whatever started it. -#}
    {% call statement('lock') %}
        select pg_advisory_xact_lock(hashtext('{{ this.schema }}.{{ this.identifier }}'))
    {% endcall %}
    {% call statement('session') %}{{ ducklake_session() }}{% endcall %}

    {%- set rebuild = existing is none -%}
    {%- if existing is not none -%}
        {%- set former = adapter.get_columns_in_relation(existing) | map(attribute='name') | list -%}
        {%- set current = get_columns_in_query(sql) | list -%}
        {%- if append and former != current -%}
            {{ exceptions.raise_compiler_error(this ~ ' keeps history, so change its columns with a migration') }}
        {%- endif -%}
        {%- set rebuild = not append and (former != current or flags.FULL_REFRESH) -%}
    {%- endif -%}

    {% if rebuild %}
        {% call statement('create') %}
            drop table if exists {{ target_relation }};
            create table {{ target_relation }} using ducklake as
            select * from (
                {{ sql }}
            ) as model limit 0
        {% endcall %}
        {% for procedure, keys in [('set_partition', settings.get('partition_by')), ('set_sort', settings.get('sort_by'))] if keys %}
            {% call statement('layout') %}
                call ducklake.{{ procedure }}('{{ target_relation }}'::regclass, '{{ keys | join("', '") }}')
            {% endcall %}
        {% endfor %}
    {% elif not append %}
        {% call statement('delete') %}delete from {{ target_relation }}{% endcall %}
    {% endif %}

    {% call statement('main') %}
        insert into {{ target_relation }}
        {{ sql }}
    {% endcall %}

    {{ run_hooks(post_hooks, inside_transaction=True) }}
    {{ adapter.commit() }}
    {{ run_hooks(post_hooks, inside_transaction=False) }}
    {{ return({'relations': [target_relation]}) }}
{% endmaterialization %}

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
