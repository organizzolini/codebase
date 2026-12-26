import { Injectable } from "@nestjs/common";

import { AttributeValueType } from "@codebase/interface/attributes";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import { SLUG_MAXIMUM_LENGTH } from "../../../../meanderaw-api.constants";
import { QueryLookupService } from "../query-lookup/query-lookup.service";

import type { MeandersPageEntity } from "../../meanders-query.entities";
import type {
  AttributeCatalog,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";
import type {
  GroupingPlan,
  GroupLevel,
  HeadingRow,
} from "./meanders-headings.types";
import type {
  GraphQLData,
  Heading,
  QueryInputValue,
} from "@codebase/interface";
import type { QuerySqlHeading } from "@codebase/persistence";

/**
 * Reads a grouping by fields: a level's headings are a number, or a category's
 * values then `other` for the meanders holding none of them.
 */
@Injectable()
export class MeandersHeadingsService {
  // 🏗 Dependency Injection

  constructor(private readonly queryLookupService: QueryLookupService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The chosen headings of a level's field, as stored, in menu order. */
  private chosenOf(
    field: NamedAttribute,
    filters: readonly string[],
    catalog: AttributeCatalog,
  ): string[] {
    const chosen = new Set(
      filters
        .filter((filter) => filter.startsWith(`${field.slug}/`))
        .map((filter) => filter.slice(field.slug.length + 1)),
    );

    if (field.valueType === AttributeValueType.NUMBER) {
      const numbers = [...chosen].map((value) =>
        Number(this.queryLookupService.headingNumber(value)),
      );

      return numbers
        .toSorted((left, right) => left - right)
        .map((number) => this.queryLookupService.headingSlug(number));
    }
    const values = [...catalog.bySlug.values()].filter(
      ({ parentId, slug }) => parentId === field.id && chosen.has(slug),
    );

    return [
      ...values.map(({ slug }) => slug),
      ...(chosen.has(QUERY_SQL_OTHER) ? [QUERY_SQL_OTHER] : []),
    ];
  }

  /** The grouping's fields, each of which must be one to group by. */
  private fieldsOf(
    levels: readonly string[],
    catalog: AttributeCatalog,
  ): NamedAttribute[] {
    return levels.map((slug) => {
      const field = this.queryLookupService.attributeOf(catalog, slug);
      if (!field.isGroupable || field.level !== "attribute") {
        throw this.queryLookupService.badInput(`${slug} cannot be grouped by.`);
      }

      return field;
    });
  }

  /** A row as the heading it answers. */
  private headingOf(
    { count, slug }: { count: number; slug: string },
    { catalog, field }: { catalog: AttributeCatalog; field: NamedAttribute },
  ): GraphQLData<Heading> {
    const isNumber = field.valueType === AttributeValueType.NUMBER;
    // A number's slug is it, a dot written `-`.
    const plain = {
      name: isNumber ? slug.replace("-", ".") : "Other",
      note: null,
    };
    const { name, note } =
      isNumber || slug === QUERY_SQL_OTHER
        ? plain
        : this.queryLookupService.attributeOf(catalog, slug, "value");

    return {
      count,
      filter: `${field.slug}/${slug}`,
      metrics: [],
      name,
      note,
    };
  }

  /** The level of the field a path reaches, if it reaches one. */
  private levelOf(
    field: NamedAttribute | undefined,
    filters: readonly string[],
    catalog: AttributeCatalog,
  ): { level?: GroupLevel } {
    if (!field) return {};

    return {
      level: { field, headings: this.chosenOf(field, filters, catalog) },
    };
  }

  /** What a `level/value` heading keeps, its value as a filter reads it. */
  private openedOf(
    level: NamedAttribute,
    value: string,
    catalog: AttributeCatalog,
  ): QuerySqlHeading {
    const { slug } = level;
    const refusal = this.queryLookupService.badInput(
      `${value} is not a heading of ${slug}.`,
    );

    if (level.valueType === AttributeValueType.NUMBER) {
      const number = this.queryLookupService.headingNumber(value);
      if (number === undefined) throw refusal;

      return { field: slug, value: String(number) };
    }
    if (
      value !== QUERY_SQL_OTHER &&
      this.queryLookupService.attributeOf(catalog, value, "value").parentId !==
        level.id
    ) {
      throw refusal;
    }

    return { field: slug, value };
  }

  // 🌎 Public Methods

  /** A page of headings, with the meanders and headings there are in all. */
  public pageOf(
    rows: readonly HeadingRow[],
    {
      catalog,
      field,
      pagination,
    }: {
      catalog: AttributeCatalog;
      field: NamedAttribute;
      pagination: QueryInputValue["pagination"];
    },
  ): GraphQLData<MeandersPageEntity> {
    return {
      groups: {
        headings: rows.flatMap(({ count, slug }) =>
          slug === null || count === null
            ? []
            : [this.headingOf({ count, slug }, { catalog, field })],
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
      this.openedOf(
        this.queryLookupService.attributeOf(catalog, group),
        value,
        catalog,
      );
    }

    const opened = (path ?? []).map((step, index): QuerySqlHeading => {
      const [group = "", value = ""] = step.split("/");
      const level = fields[index];

      if (level?.slug !== group) {
        if (!catalog.bySlug.has(group))
          throw this.queryLookupService.notFound(group, "attribute");
        throw this.queryLookupService.badInput(
          `${step} is not a heading of ${String(level?.slug)}.`,
        );
      }

      return this.openedOf(level, value, catalog);
    });
    return { ...this.levelOf(fields[opened.length], chosen, catalog), opened };
  }

  /** The slugs `level/value` headings name, not yet checked. */
  public slugsOf(headings: readonly string[]): string[] {
    return headings
      .flatMap((heading) => heading.split("/", 2))
      .filter(
        (slug) =>
          slug !== QUERY_SQL_OTHER && slug.length <= SLUG_MAXIMUM_LENGTH,
      );
  }
}
