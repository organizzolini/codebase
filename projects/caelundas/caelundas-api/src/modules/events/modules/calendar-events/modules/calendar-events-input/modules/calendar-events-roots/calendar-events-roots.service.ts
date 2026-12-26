import { BadRequestException, Injectable } from "@nestjs/common";

import { QueryRootsService } from "@codebase/interface";

import { MAXIMUM_GROUP_LEVELS } from "../../../../../grouping/grouping.constants";

import type {
  GraphQLData,
  QueryInputValue,
  SortLevelInput,
} from "@codebase/interface";
import type { Attribute } from "@codebase/interface/attributes";

/**
 * Writes the roots a query groups, sorts or filters by as their attributes.
 */
@Injectable()
export class CalendarEventsRootsService {
  // 🏗 Dependency Injection

  constructor(private readonly queryRootsService: QueryRootsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * A filter with each root's `ANY` written as its attributes'. An attribute with
   * values is one of them too, so it may be a root's exception.
   */
  public expandFiltering(
    filtering: QueryInputValue["filtering"],
    rows: readonly GraphQLData<Attribute>[],
  ): QueryInputValue["filtering"] {
    if (!filtering) return filtering;

    const listing = new Set(
      rows.flatMap(({ parents }) => (parents ?? []).map(({ slug }) => slug)),
    );
    const offered = rows.map((row) =>
      row.parents?.length && listing.has(row.slug)
        ? { ...row, parents: [...row.parents, { order: 0, slug: row.slug }] }
        : row,
    );

    return {
      root: this.queryRootsService.expandRootFilters(filtering.root, offered),
    };
  }

  /**
   * A grouping with each root written as its groupable attributes, each a level,
   * a stepped one by its first step. The site expands its levels alike.
   */
  public expandGrouping(
    grouping: QueryInputValue["grouping"],
    rows: readonly GraphQLData<Attribute>[],
  ): QueryInputValue["grouping"] {
    if (!grouping) return grouping;

    const offered = rows.filter(
      ({ isGroupable, parents }) => isGroupable === true || !parents?.length,
    );
    const steps = new Map(
      rows.map(({ groupingSteps, slug }) => [slug, groupingSteps?.[0]?.slug]),
    );
    const levels = [
      ...new Set(
        grouping.levels.flatMap((level) => {
          const expanded = this.queryRootsService.expandRoots([level], offered);

          return expanded[0] === level
            ? expanded
            : expanded.map((slug) => steps.get(slug) ?? slug);
        }),
      ),
    ];

    if (levels.length > MAXIMUM_GROUP_LEVELS) {
      throw new BadRequestException(
        `A grouping takes at most ${String(MAXIMUM_GROUP_LEVELS)} levels, and its roots stand for ${String(levels.length)}.`,
      );
    }

    // A heading of a level no longer there would be dropped unsaid.
    const unmatched = grouping.filters?.find(
      (filter) => !levels.includes(filter.slice(0, filter.indexOf("/"))),
    );

    if (unmatched !== undefined) {
      throw new BadRequestException(
        `"${unmatched}" names a heading of an attribute, not a root.`,
      );
    }

    return { ...grouping, levels };
  }

  /**
   * A query with every root written out, by the rows of the attributes answer,
   * once the limits have counted it as sent.
   */
  public expandQuery(
    query: QueryInputValue,
    rows: readonly GraphQLData<Attribute>[],
  ): QueryInputValue {
    return {
      ...query,
      filtering: this.expandFiltering(query.filtering, rows),
      grouping: this.expandGrouping(query.grouping, rows),
      sorting: query.sorting && {
        levels: this.expandSorting(query.sorting.levels, rows),
      },
    };
  }

  /** Sort levels with each root written as its sortable attributes, each once. */
  public expandSorting(
    levels: readonly GraphQLData<SortLevelInput>[],
    rows: readonly GraphQLData<Attribute>[],
  ): GraphQLData<SortLevelInput>[] {
    const offered = rows.filter(
      ({ isSortable, parents }) => isSortable === true || !parents?.length,
    );
    const expanded = new Map<string, GraphQLData<SortLevelInput>>();

    for (const { field, order } of levels) {
      for (const member of this.queryRootsService.expandRoots(
        [field],
        offered,
      )) {
        if (!expanded.has(member)) {
          expanded.set(member, { field: member, order });
        }
      }
    }

    return [...expanded.values()];
  }
}
