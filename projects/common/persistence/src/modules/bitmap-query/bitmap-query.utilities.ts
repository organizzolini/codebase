import {
  BITMAP_AGGREGATES,
  BITMAP_ALL,
  BITMAP_EMPTY,
  BITMAP_IDENTIFIER_PATTERN,
  BitmapIdentifierError,
  bitmapRangeMessage,
} from "./bitmap-query.constants";

import type {
  BitmapLookupRow,
  BitmapMeasure,
  BitmapNames,
  BitmapPosition,
  BitmapQuery,
  BitmapReferences,
  BitmapSort,
  BitmapStatement,
  BitmapTables,
  FilterNode,
  FilterReference,
} from "./bitmap-query.types";

// 🌎 Public Functions

/**
 * Compiles the level's headings, counted, sorted and paged.
 * @throws BitmapIdentifierError, or RangeError for an unusable page or bound.
 */
export function compileLevel(
  tables: BitmapTables,
  query: BitmapQuery,
  { page, path }: BitmapPosition,
): BitmapStatement {
  assertPage(page);

  const { names, parameters } = nameTables(tables);
  const { bind } = names;
  const combined = combinedBitmap(names, query, path);
  const measured = measuresOf(names, query.measures ?? []);
  const { key, table } = headingsTable(names, query, {
    combined,
    measured: measured !== undefined,
    path,
  });
  const clauses = [
    ...commonTables(names, combined),
    table,
    "kept as (select * from headings where heading_count > 0)",
    `paged as (select * from kept order by ${key} ${direction(query.sort)} nulls last, slug limit ${bind(page.limit)} offset ${bind(page.offset)})`,
  ];
  const text = `with ${clauses.join(",\n")}
select (select count(*) from kept) as total, paged.group_slug, paged.slug, paged.heading_count${measured === undefined ? "" : `, ${measured.select}`}
from (select 1) as anchor
left join paged on true${measured === undefined ? "" : `\n${measured.join(combined !== undefined)}`}
order by paged.${key} ${direction(query.sort)} nulls last, paged.slug`;

  return { parameters, text };
}

/**
 * Compiles the lookup of every group and filter the query and path name.
 * @throws BitmapIdentifierError when a name is not a lowercase identifier.
 */
export function compileLookup(
  tables: BitmapTables,
  query: BitmapQuery,
  path: readonly FilterReference[],
): BitmapStatement {
  const { names, parameters } = nameTables(tables);
  const { bind, filters, groups } = names;
  const references = referencesOf(query, path);
  const text = `select 'group' as kind, g.${groups.slug} as group_slug, null::text as slug
from ${groups.table} g
where g.${groups.slug} = any(${bind(references.groups)}::text[])
union all
select 'filter', g.${groups.slug}, f.${filters.slug}
from ${filters.table} f
join ${groups.table} g on g.${groups.id} = f.${filters.group}
join unnest(${bind(references.filters.map(({ group }) => group))}::text[], ${bind(references.filters.map(({ slug }) => slug))}::text[]) as r(group_slug, slug)
  on r.group_slug = g.${groups.slug} and r.slug = f.${filters.slug}`;

  return { parameters, text };
}

/**
 * Compiles one page of members, by table scan or `rb_select`.
 * @throws BitmapIdentifierError, or RangeError for an unusable page or bound.
 */
export function compileMembers(
  tables: BitmapTables,
  query: BitmapQuery,
  { page, path, sort = {} }: BitmapPosition,
): BitmapStatement {
  assertPage(page);

  const { names, parameters } = nameTables(tables);
  const combined = combinedBitmap(names, query, path);
  const paged = membersPage(names, combined, { page, sort });
  const clauses = [...commonTables(names, combined), `paged as (${paged})`];
  const text = `with ${clauses.join(",\n")}
select ${combined === undefined ? `(select count(*) from ${names.members.table})` : "rb_cardinality(c.bitmap)"} as total, paged.member_key
from ${combined === undefined ? "(select 1) as anchor" : "c"}
left join paged on true
order by paged.sort_value ${direction(sort)} nulls last, paged.member_key`;

  return { parameters, text };
}

/** The first slug the query and path name that the lookup `rows` lack, or `undefined`. */
export function firstUnknownSlug(
  query: BitmapQuery,
  path: readonly FilterReference[],
  rows: readonly BitmapLookupRow[],
): string | undefined {
  const found = new Set(
    rows.map(({ group_slug, kind, slug }) =>
      kind === "group" ? group_slug : `${group_slug}/${String(slug)}`,
    ),
  );
  const { filters, groups } = referencesOf(query, path);

  return (
    groups.find((group) => !found.has(group)) ??
    filters
      .map(({ group, slug }) => `${group}/${slug}`)
      .find((reference) => !found.has(reference))
  );
}

/** The slugs a query and path name. */
export function referencesOf(
  query: BitmapQuery,
  path: readonly FilterReference[],
): BitmapReferences {
  const leaves = (node: FilterNode | undefined): FilterReference[] => {
    if (node === undefined || "range" in node) {
      return [];
    }
    if ("filter" in node) {
      return [node.filter];
    }
    if ("not" in node) {
      return leaves(node.not);
    }

    return ("and" in node ? node.and : node.or).flatMap((child) =>
      leaves(child),
    );
  };

  const chosen = query.chosenHeadings ?? query.headings ?? [];

  return {
    filters: [...leaves(query.filter), ...path, ...chosen],
    groups: query.levels,
  };
}

// 🔏 Private Functions

/** The SQL aggregate of one measure over the member rows `m`, as `alias`. */
function aggregateOf(
  { aggregate, column, name }: BitmapMeasure,
  alias: string,
): string {
  if (!BITMAP_AGGREGATES.has(aggregate)) {
    throw new BitmapIdentifierError(
      aggregate,
      `${aggregate} is not an aggregate: count, max, min or sum.`,
    );
  }
  if (aggregate === "count") {
    return `count(*) as ${alias}`;
  }
  if (column === undefined) {
    throw new BitmapIdentifierError(
      name,
      `The ${aggregate} measure ${name} needs a column.`,
    );
  }

  return `${aggregate}(m.${quote(column)}) as ${alias}`;
}

/** Fails on a measure name that is not an identifier, or used twice, which would collapse into one key. */
function assertDistinct(measures: readonly BitmapMeasure[]): void {
  const seen = new Set<string>();

  for (const { name } of measures) {
    quote(name);
    if (seen.has(name)) {
      throw new BitmapIdentifierError(
        name,
        `The measure name ${name} is used twice.`,
      );
    }
    seen.add(name);
  }
}

/** Throws a `RangeError` unless `limit` and `offset` are non-negative integers. */
function assertPage({ limit, offset }: BitmapPosition["page"]): void {
  for (const value of [limit, offset]) {
    if (!Number.isInteger(value) || value < 0) {
      throw new RangeError(bitmapRangeMessage("A page number", value));
    }
  }
}

/** `rb_and` or `rb_or` of two bitmap expressions. */
function combine(
  operator: "rb_and" | "rb_or",
  left: string,
  right: string,
): string {
  return `${operator}(${left}, ${right})`;
}

/** The bitmap expression of the query and path together, or `undefined` when nothing restricts the members. */
function combinedBitmap(
  names: BitmapNames,
  query: BitmapQuery,
  path: readonly FilterReference[],
): string | undefined {
  const restriction = restrictionOf(query, path);

  return restriction === undefined ? undefined : expression(names, restriction);
}

/** The tables every statement may need: every member once, and the combined bitmap. */
function commonTables(
  { members }: BitmapNames,
  combined: string | undefined,
): string[] {
  return [
    ...(combined?.includes(BITMAP_ALL) === true
      ? [
          `everyone as (select coalesce(rb_build_agg(${members.key}::integer), ${BITMAP_EMPTY}) as bitmap from ${members.table})`,
        ]
      : []),
    ...(combined === undefined ? [] : [`c as (select ${combined} as bitmap)`]),
  ];
}

/** `asc` or `desc`. */
function direction({ descending }: BitmapSort): string {
  return descending === true ? "desc" : "asc";
}

/** One filter tree node as a bitmap expression. */
function expression(names: BitmapNames, node: FilterNode): string {
  if ("and" in node || "or" in node) {
    const operator = "and" in node ? "rb_and" : "rb_or";
    const terms: string[] = [];

    for (const child of "and" in node ? node.and : node.or) {
      terms.push(expression(names, child));
    }

    if (terms.length === 0) {
      return operator === "rb_and" ? BITMAP_ALL : BITMAP_EMPTY;
    }

    return terms.reduce((left, right) => combine(operator, left, right));
  }
  if ("not" in node) {
    return `rb_andnot(${BITMAP_ALL}, ${expression(names, node.not)})`;
  }
  if ("filter" in node) {
    return filterBitmap(names, node.filter);
  }

  return rangeBitmap(names, node.range);
}

/** The stored bitmap of one filter, found by its group's slug and its own. */
function filterBitmap(
  { bind, filters, groups }: BitmapNames,
  { group, slug }: FilterReference,
): string {
  return `(select f.${filters.bitmap} from ${filters.table} f join ${groups.table} g on g.${groups.id} = f.${filters.group} where g.${groups.slug} = ${bind(group)} and f.${filters.slug} = ${bind(slug)})`;
}

/** The expression that orders headings, or `undefined` to order them by count. */
function headingColumn(
  { ranks }: BitmapNames,
  { order = [], sort }: BitmapQuery,
): string | undefined {
  if (sort.column !== undefined) {
    return `f.${quote(sort.column)}`;
  }

  if (sort.descending !== undefined || order.length === 0) {
    return undefined;
  }

  const columns = order.map((name) => `f.${quote(name)}`);

  if (ranks !== undefined) {
    columns.push(
      `(select r.${ranks.rank} from ${ranks.table} r where r.${ranks.id} = f.${ranks.reference})`,
    );
  }

  return `coalesce(${columns.join(", ")})`;
}

/** The `headings` table of the level the path opens, and the column ordering it. */
function headingsTable(
  names: BitmapNames,
  query: BitmapQuery,
  {
    combined,
    measured,
    path,
  }: {
    combined: string | undefined;
    measured: boolean;
    path: readonly FilterReference[];
  },
): { key: "heading_count" | "sort_value"; table: string } {
  const { bind, filters, groups } = names;
  const level = query.levels[path.length];
  const chosen = (query.chosenHeadings ?? query.headings ?? [])
    .filter(({ group }) => group === level)
    .map(({ slug }) => slug);
  const count =
    combined === undefined
      ? `f.${filters.count}`
      : `rb_and_cardinality(c.bitmap, f.${filters.bitmap})`;
  const column = headingColumn(names, query);

  return {
    key: column === undefined ? "heading_count" : "sort_value",
    table: `headings as (
  select g.${groups.slug} as group_slug, f.${filters.slug} as slug, ${count} as heading_count, ${column ?? "null"} as sort_value${measured ? `, f.${filters.bitmap} as heading_bitmap` : ""}
  from ${filters.table} f
  join ${groups.table} g on g.${groups.id} = f.${filters.group}
  ${combined === undefined ? "" : "cross join c"}
  where g.${groups.slug} = ${bind(level)}${filters.heading === undefined ? "" : ` and f.${filters.heading}`}${chosen.length === 0 ? "" : ` and f.${filters.slug} = any(${bind(chosen)}::text[])`}
)`,
  };
}

/** The lateral aggregates over a heading's final set and the JSON object of their results, or `undefined` for none. */
function measuresOf(
  names: BitmapNames,
  measures: readonly BitmapMeasure[],
): undefined | { join: (restricted: boolean) => string; select: string } {
  if (measures.length === 0) {
    return undefined;
  }

  assertDistinct(measures);

  const aggregates = measures.map((measure, index) =>
    aggregateOf(measure, `measure_${String(index)}`),
  );
  const pairs = measures.map(
    ({ name }, index) =>
      `${names.bind(name)}::text, measured.measure_${String(index)}`,
  );

  return {
    join: (restricted) =>
      `left join lateral (select ${restricted ? "rb_and((select bitmap from c), paged.heading_bitmap)" : "paged.heading_bitmap"} as bitmap) as final on true
left join lateral (select ${aggregates.join(", ")} from rb_iterate(final.bitmap) as member join ${names.members.table} m on m.${names.members.key} = member) as measured on true`,
    select: `jsonb_build_object(${pairs.join(", ")}) as measures`,
  };
}

/** The page of members: `rb_select` for a restricted key order, else an ordered table scan. */
function membersPage(
  { bind, members }: BitmapNames,
  combined: string | undefined,
  {
    page: { limit, offset },
    sort,
  }: { page: BitmapPosition["page"]; sort: BitmapSort },
): string {
  if (combined !== undefined && sort.column === undefined) {
    return `select k as member_key, k as sort_value
  from c, rb_iterate(rb_select(c.bitmap, ${bind(limit)}::bigint, ${bind(offset)}::bigint, ${String(sort.descending === true)})) as k`;
  }

  const column = `m.${sort.column === undefined ? members.key : quote(sort.column)}`;

  return `select m.${members.key} as member_key, ${column} as sort_value
  from ${members.table} m${combined === undefined ? "" : ", c"}
  ${combined === undefined ? "" : `where rb_contains(c.bitmap, m.${members.key}::integer)`}
  order by ${column} ${direction(sort)} nulls last, m.${members.key}
  limit ${bind(limit)} offset ${bind(offset)}`;
}

/** Validates every table and column name, quoted, with an empty parameter list to bind into. */
function nameTables({ filters, groups, members, ranks }: BitmapTables): {
  names: BitmapNames;
  parameters: unknown[];
} {
  const parameters: unknown[] = [];

  return {
    names: {
      bind: (value) => `$${String(parameters.push(value))}`,
      filters: {
        bitmap: quote(filters.bitmap),
        count: quote(filters.count),
        group: quote(filters.group),
        ...(filters.heading === undefined
          ? {}
          : { heading: quote(filters.heading) }),
        slug: quote(filters.slug),
        table: quote(filters.table),
      },
      groups: {
        id: quote(groups.id),
        slug: quote(groups.slug),
        table: quote(groups.table),
      },
      members: { key: quote(members.key), table: quote(members.table) },
      ...(ranks === undefined
        ? {}
        : {
            ranks: {
              id: quote(ranks.id),
              rank: quote(ranks.rank),
              reference: quote(ranks.reference),
              table: quote(ranks.table),
            },
          }),
    },
    parameters,
  };
}

/** Quotes a name that is a plain lowercase identifier. */
function quote(name: string): string {
  if (!BITMAP_IDENTIFIER_PATTERN.test(name)) {
    throw new BitmapIdentifierError(name);
  }

  return `"${name}"`;
}

/** The bitmap of the members whose column falls in `[start, end)`. */
function rangeBitmap(
  { bind, members }: BitmapNames,
  range: { column: string; end?: number; start?: number },
): string {
  const column = `m.${quote(range.column)}`;

  for (const bound of [range.start, range.end]) {
    if (bound !== undefined && !Number.isFinite(bound)) {
      throw new RangeError(bitmapRangeMessage("A range bound", bound));
    }
  }

  // An untyped parameter takes its column's type, so a smallint one rejects 1.5
  // and 99999. A rounded bigint bound keeps the index; numeric is then exact.
  const bound = (
    operator: "<" | ">=",
    value: number,
    round: (value: number) => number,
  ): string[] => [
    ...(Number.isSafeInteger(round(value))
      ? [`${column} ${operator} ${bind(round(value))}::bigint`]
      : []),
    ...(Number.isSafeInteger(value)
      ? []
      : [`${column} ${operator} ${bind(value)}::numeric`]),
  ];
  const bounds = [
    ...(range.start === undefined ? [] : bound(">=", range.start, Math.floor)),
    ...(range.end === undefined ? [] : bound("<", range.end, Math.ceil)),
  ];

  return `(select coalesce(rb_build_agg(m.${members.key}::integer), ${BITMAP_EMPTY}) from ${members.table} m${bounds.length === 0 ? "" : ` where ${bounds.join(" and ")}`})`;
}

/** The tree the query and path select together as one AND, or `undefined` when nothing restricts the members. */
function restrictionOf(
  query: BitmapQuery,
  path: readonly FilterReference[],
): FilterNode | undefined {
  const nodes: FilterNode[] = [
    ...(query.filter === undefined ? [] : [query.filter]),
    ...path.map((filter) => ({ filter })),
  ];

  return nodes.length === 0 ? undefined : { and: nodes };
}
