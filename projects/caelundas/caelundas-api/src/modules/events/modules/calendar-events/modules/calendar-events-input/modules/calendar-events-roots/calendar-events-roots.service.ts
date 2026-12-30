import { BadRequestException, Injectable } from "@nestjs/common";

import { QueryRootsService } from "@codebase/interface";

import { MAXIMUM_GROUP_FACETS } from "../../../../../grouping/grouping.constants";

import type {
  GraphQLData,
  QueryInputValue,
  SortingFacetInput,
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
      rows.flatMap(({ parents }) => parents.map(({ slug }) => slug)),
    );
    const offered = rows.map((row) =>
      row.parents.length > 0 && listing.has(row.slug)
        ? { ...row, parents: [...row.parents, { order: 0, slug: row.slug }] }
        : row,
    );

    return {
      root: this.queryRootsService.expandRootFilters(filtering.root, offered),
    };
  }

  /**
   * A grouping with each root written as its groupable attributes, each a facet,
   * a stepped one by its first step. The site expands its facets alike.
   */
  public expandGrouping(
    grouping: QueryInputValue["grouping"],
    rows: readonly GraphQLData<Attribute>[],
  ): QueryInputValue["grouping"] {
    if (!grouping) return grouping;

    const offered = rows.filter(
      ({ isGroupable, parents }) => isGroupable || parents.length === 0,
    );
    const steps = new Map(
      rows.map(({ groupingSteps, slug }) => [slug, groupingSteps[0]?.slug]),
    );
    const facets = [
      ...new Set(
        grouping.facets.flatMap((facet) => {
          const expanded = this.queryRootsService.expandRoots([facet], offered);

          return expanded[0] === facet
            ? expanded
            : expanded.map((slug) => steps.get(slug) ?? slug);
        }),
      ),
    ];

    if (facets.length > MAXIMUM_GROUP_FACETS) {
      throw new BadRequestException(
        `A grouping takes at most ${String(MAXIMUM_GROUP_FACETS)} facets, and its roots stand for ${String(facets.length)}.`,
      );
    }

    return { ...grouping, facets };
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
        facets: this.expandSorting(query.sorting.facets, rows),
      },
    };
  }

  /** Sort facets with each root written as its sortable attributes, each once. */
  public expandSorting(
    facets: readonly GraphQLData<SortingFacetInput>[],
    rows: readonly GraphQLData<Attribute>[],
  ): GraphQLData<SortingFacetInput>[] {
    const offered = rows.filter(
      ({ isSortable, parents }) => isSortable || parents.length === 0,
    );
    const expanded = new Map<string, GraphQLData<SortingFacetInput>>();

    for (const { field, order } of facets) {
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
