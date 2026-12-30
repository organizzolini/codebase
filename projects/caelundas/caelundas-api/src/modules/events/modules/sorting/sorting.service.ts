import { BadRequestException, Injectable } from "@nestjs/common";

import { SortOrder } from "@codebase/interface";

import { AttributesService } from "../../../attributes/attributes.service";
import { METRIC_ALIASES } from "../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";

import { RESERVED_SORT_FIELDS } from "./sorting.constants";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { MetricCatalog } from "../../../metrics/modules/measures/measures.types";
import type { SortDirection, SortFacet } from "./sorting.types";
import type { GraphQLData, SortingFacetInput } from "@codebase/interface";

/**
 * Resolves what each sort facet orders by, rejecting an attribute whose isSortable
 * flag is off, and places the values of an attribute sort.
 */
@Injectable()
export class SortingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly measuresService: MeasuresService,
    private readonly attributesService: AttributesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Why an ungrouped read cannot sort by a field. */
  private refuse(field: string, catalog: MetricCatalog): BadRequestException {
    return new BadRequestException(
      catalog.metrics.has(METRIC_ALIASES[field] ?? field)
        ? `Ungrouped, only a grouped read can sort by the metric "${field}".`
        : `Unknown attribute "${field}": a sort facet orders by ${RESERVED_SORT_FIELDS.join(", ")}, an attribute key, or a metric when grouped.`,
    );
  }

  /** What one field names: a reserved field, then an attribute, then a metric. */
  private resolve(
    field: string,
    direction: SortDirection,
    context: Readonly<{
      catalog: MetricCatalog;
      grouped: boolean;
      index: AttributeIndex;
    }>,
  ): SortFacet[] {
    const { catalog, grouped, index } = context;
    const reserved = RESERVED_SORT_FIELDS.find((name) => name === field);

    // A group's duration is the catalog's total.
    if (reserved !== undefined && !(grouped && reserved === "duration")) {
      return [{ direction, kind: reserved }];
    }

    // An attribute sorts; a value of one does not.
    const id = index.idByKey.get(field);

    if (
      reserved === undefined &&
      index.paths.get(id ?? "")?.parentId === null
    ) {
      return [{ attribute: field, direction, kind: "attribute" }];
    }

    if (grouped) {
      return this.measuresService
        .resolveMetrics(catalog, [field])
        .map((metric) => ({ direction, kind: "metric", metric }));
    }

    throw this.refuse(field, catalog);
  }

  // 🌎 Public Methods

  /** Each attribute a sort reads, with the place of each of its values. */
  public placesOf(
    facets: readonly SortFacet[],
    index: AttributeIndex,
  ): ReadonlyMap<string, ReadonlyMap<string, number>> {
    return new Map(
      facets.flatMap((facet) => {
        if (facet.kind !== "attribute") return [];

        // In rank order; a value has none.
        const id = index.idByKey.get(facet.attribute) ?? "";
        const values = index.children.get(id) ?? [];
        const places = new Map(values.map((value, place) => [value, place]));

        return places.size === 0 ? [] : [[facet.attribute, places] as const];
      }),
    );
  }

  /**
   * The facets a query was given, resolved: a field nothing answers to, or a
   * attribute the isSortable flag keeps out, is a bad request.
   */
  public sanitize(
    facets: null | readonly GraphQLData<SortingFacetInput>[] | undefined,
    context: Readonly<{
      catalog: MetricCatalog;
      grouped: boolean;
      index: AttributeIndex;
    }>,
  ): SortFacet[] {
    const { index } = context;
    const resolved = (facets ?? []).flatMap(({ field, order }) =>
      this.resolve(
        field,
        order === SortOrder.DESCENDING ? "desc" : "asc",
        context,
      ),
    );

    if (!resolved.some((facet) => facet.kind === "attribute")) {
      return resolved;
    }

    const blocked = this.attributesService.findBlocked(index, "sort");

    for (const facet of resolved) {
      const id =
        facet.kind === "attribute"
          ? index.idByKey.get(facet.attribute)
          : undefined;

      if (facet.kind === "attribute" && id !== undefined && blocked.has(id)) {
        throw new BadRequestException(
          `The attribute ${facet.attribute} cannot be sorted by: its isSortable flag is off.`,
        );
      }
    }

    return resolved;
  }
}
