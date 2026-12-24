import { Injectable } from "@nestjs/common";

import {
  attributeOf,
  badInput,
  linksToSql,
  notFound,
} from "../query-lookup/query-lookup.utilities";

import { OTHER_SLUG } from "./grouping-sql.constants";

import type { MeandersPageEntity } from "../../meanders-query.entities";
import type { FilterPlan } from "../filtering-sql/filtering-sql.types";
import type {
  AttributeCatalog,
  NamedAttribute,
  SqlStatement,
} from "../query-lookup/query-lookup.types";
import type {
  GroupingPlan,
  GroupLevel,
  GroupPageInput,
  HeadingRow,
} from "./grouping-sql.types";
import type { GraphQLData, QueryInputValue } from "@codebase/interface";

/**
 * Compiles a grouping by fields: a level's headings are the field's values,
 * then `other` for the meanders holding none of them.
 */
@Injectable()
export class GroupingSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The grouping's fields, each of which must be one to group by. */
  private fieldsOf(
    levels: readonly string[],
    catalog: AttributeCatalog,
  ): NamedAttribute[] {
    return levels.map((slug) => {
      const field = attributeOf(catalog, slug);
      if (!field.isGroupable || field.parentId !== null) {
        throw badInput(`${slug} cannot be grouped by.`);
      }

      return field;
    });
  }

  /** What a `level/value` heading keeps. */
  private headingOf(
    level: NamedAttribute,
    value: string,
    catalog: AttributeCatalog,
  ): FilterPlan {
    if (value === OTHER_SLUG) {
      return {
        child: { field: level, kind: "links", picks: [level] },
        kind: "not",
      };
    }

    const picked = attributeOf(catalog, value, "value");

    if (picked.parentId !== level.id) {
      throw badInput(`${value} is not a heading of ${level.slug}.`);
    }

    return { field: level, kind: "links", picks: [picked] };
  }

  /** The level the path reaches, listing its chosen headings if it has any. */
  private levelOf(
    field: NamedAttribute,
    filters: readonly string[],
    catalog: AttributeCatalog,
  ): GroupLevel {
    const values = filters
      .filter((filter) => filter.startsWith(`${field.slug}/`))
      .map((filter) => filter.slice(field.slug.length + 1));

    if (values.length === 0) {
      return { chosen: undefined, field, hasOther: true };
    }

    return {
      chosen: values
        .filter((value) => value !== OTHER_SLUG)
        .map((value) => attributeOf(catalog, value, "value")),
      field,
      hasOther: values.includes(OTHER_SLUG),
    };
  }

  /** The condition on `value` picking the level's headings. */
  private listedSql(
    { chosen, field }: GroupLevel,
    bind: (id: string) => string,
  ): string {
    if (chosen === undefined) return `parent_id = ${bind(field.id)}`;

    return chosen.map(({ id }) => `id = ${bind(id)}`).join(" or ") || "false";
  }

  /** The row counting the meanders holding no value, when there are any. */
  private otherSql(
    { field }: GroupLevel,
    bind: (id: string) => string,
  ): string {
    return ` union all select '${OTHER_SLUG}', 'Other', null, count(*)::integer, 0, null, 1 from "picked" where "id" not in (select meander_id from meander_attributes where ${linksToSql(bind, "attribute_id", [field])}) having count(*) > 0`;
  }

  // 🌎 Public Methods

  /** A page of headings, with the meanders and headings there are in all. */
  public answer(
    rows: readonly HeadingRow[],
    {
      level,
      pagination,
    }: {
      level: GroupLevel;
      pagination: QueryInputValue["pagination"];
    },
  ): GraphQLData<MeandersPageEntity> {
    return {
      groups: {
        headings: rows.flatMap(({ count, name, note, slug }) =>
          slug === null || name === null || count === null
            ? []
            : [
                {
                  count,
                  filter: `${level.field.slug}/${slug}`,
                  metrics: [],
                  name,
                  note,
                },
              ],
        ),
        pageInfo: { ...pagination, total: rows[0]?.total ?? 0 },
      },
      meanders: null,
      pageInfo: { ...pagination, total: rows[0]?.items ?? 0 },
    };
  }

  /**
   * The level a query reaches and what its path keeps.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT for a bad one.
   */
  public plan(
    { grouping, path }: QueryInputValue,
    catalog: AttributeCatalog,
  ): GroupingPlan {
    const { filters, levels } = grouping ?? { levels: [] };
    const fields = this.fieldsOf(levels, catalog);
    const chosen = filters ?? [];

    for (const filter of chosen) {
      const [group = "", value = ""] = filter.split("/");
      // Refuses what a path could not open.
      this.headingOf(attributeOf(catalog, group), value, catalog);
    }

    const opened = (path ?? []).map((step, index) => {
      const [group = "", value = ""] = step.split("/");
      const level = fields[index];

      if (level?.slug !== group) {
        if (!catalog.bySlug.has(group)) throw notFound(group, "attribute");
        throw badInput(`${step} is not a heading of ${String(level?.slug)}.`);
      }

      return this.headingOf(level, value, catalog);
    });
    const reached = fields[opened.length];

    return {
      ...(reached && { level: this.levelOf(reached, chosen, catalog) }),
      opened,
    };
  }

  /** Every slug a grouping and its path name. */
  public slugsOf({ grouping, path }: QueryInputValue): string[] {
    const headings = [...(grouping?.filters ?? []), ...(path ?? [])];

    return [
      ...(grouping?.levels ?? []),
      ...headings
        .flatMap((heading) => heading.split("/"))
        .filter((slug) => slug !== OTHER_SLUG),
    ];
  }

  /**
   * A page of a level's headings holding any meander, by rank, value, slug,
   * then `other`, each row with both totals.
   */
  public statement({
    filtered,
    level,
    page,
    size,
  }: GroupPageInput): SqlStatement {
    const parameters = [...filtered.parameters];
    const bind = (value: number | string): string =>
      `$${String(parameters.push(value))}`;
    const listed = this.listedSql(level, bind);
    const other = level.hasOther ? this.otherSql(level, bind) : "";
    const order = `"last", "rank", "value", slug`;
    const clauses = [
      `"picked" as materialized (${filtered.sql})`,
      `"listed" as (select id, slug, "name", note, rank, "value" from attributes where ${listed})`,
      `"counted" as (select "link".attribute_id as id, count(*)::integer as count from meander_attributes as "link" inner join "listed" on "listed".id = "link".attribute_id where "link".meander_id in (select "id" from "picked") group by "link".attribute_id)`,
      `"headings" as (select "listed".slug, "listed"."name", "listed".note, "counted".count, "listed".rank, "listed"."value", 0 as "last" from "counted" inner join "listed" on "listed".id = "counted".id${other})`,
      `"page" as (select * from "headings" order by ${order} limit ${bind(size)}::text::bigint offset ${bind((page - 1) * size)}::text::bigint)`,
    ];

    return {
      parameters,
      sort: [`"page"."last"`, `"page"."rank"`, `"page"."value"`, `"page".slug`],
      sql: `with ${clauses.join(",\n")}
select "kept"."items", "totals"."total", "page".slug, "page"."name", "page".note, "page".count
from (select count(*)::integer as "items" from "picked") as "kept"
cross join (select count(*)::integer as "total" from "headings") as "totals"
left join "page" on true`,
    };
  }
}
