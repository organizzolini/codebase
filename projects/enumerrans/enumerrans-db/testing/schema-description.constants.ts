// 🔐 Private Constants

// 🔑 Public Constants

/** Lists each object of the enumerrans schemas that no extension owns. */
export const SCHEMA_QUERY = `
  with namespaces as (
    select oid, nspname from pg_namespace where nspname in ('enumerrans', 'enumerrans_analytical')
  ),
  relations as (
    select c.oid, c.relkind, c.relam, n.nspname || '.' || c.relname as name
    from pg_class as c
    inner join namespaces as n on c.relnamespace = n.oid
    where not exists (select from pg_depend as d where d.objid = c.oid and d.deptype = 'e')
  )
  select concat_ws(' ', 'relation', r.name, r.relkind, m.amname) as line
    from relations as r left join pg_am as m on m.oid = r.relam
  union all
  select concat_ws(' ', 'column', r.name,
      row_number() over (partition by r.oid order by a.attnum), a.attname,
      format_type(a.atttypid, a.atttypmod), a.attnotnull, pg_get_expr(d.adbin, d.adrelid))
    from relations as r
    inner join pg_attribute as a on a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped
    left join pg_attrdef as d on d.adrelid = r.oid and d.adnum = a.attnum
  union all
  select concat_ws(' ', 'comment', r.name, d.objsubid, d.description)
    from relations as r
    inner join pg_description as d on d.objoid = r.oid and d.classoid = 'pg_class'::regclass
  union all
  select concat_ws(' ', 'constraint', r.name, c.conname, pg_get_constraintdef(c.oid))
    from relations as r inner join pg_constraint as c on c.conrelid = r.oid
  union all
  select concat_ws(' ', 'index', pg_get_indexdef(r.oid)) from relations as r where r.relkind = 'i'
  union all
  select concat_ws(' ', 'view', r.name, pg_get_viewdef(r.oid)) from relations as r where r.relkind = 'v'
  union all
  select concat_ws(' ', 'trigger', pg_get_triggerdef(t.oid))
    from relations as r inner join pg_trigger as t on t.tgrelid = r.oid and not t.tgisinternal
  union all
  select concat_ws(' ', 'function', pg_get_functiondef(p.oid))
    from pg_proc as p
    inner join namespaces as n on p.pronamespace = n.oid
    where not exists (select from pg_depend as d where d.objid = p.oid and d.deptype = 'e')
  order by line`;
