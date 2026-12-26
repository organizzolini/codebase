import { BadRequestException, Injectable } from "@nestjs/common";

import { SortOrder } from "@codebase/interface";

import { AttributesService } from "../../../attributes/attributes.service";
import { METRIC_ALIASES } from "../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";

import { RESERVED_SORT_FIELDS } from "./sorting.constants";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { MetricCatalog } from "../../../metrics/modules/measures/measures.types";
import type { SortDirection, SortLevel, SortPlaces } from "./sorting.types";
import type { GraphQLData, SortLevelInput } from "@codebase/interface";

/**
 * Resolves what each sort level orders by, rejecting an attribute whose isSortable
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

  /** The place of each value of a sort's field, in rank order; none for a value. */
  private listPlaces(
    attribute: string,
    index: AttributeIndex,
  ): [string, number][] {
    const values = index.children.get(index.idByKey.get(attribute) ?? "") ?? [];

    return values.map((id, place) => [id, place]);
  }

  /** Why an ungrouped read cannot sort by a field. */
  private refuse(field: string, catalog: MetricCatalog): BadRequestException {
    return new BadRequestException(
      catalog.metrics.has(METRIC_ALIASES[field] ?? field)
        ? `Ungrouped, only a grouped read can sort by the metric "${field}".`
        : `Unknown attribute "${field}": a sort level orders by ${RESERVED_SORT_FIELDS.join(", ")}, an attribute key, or a metric when grouped.`,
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
  ): SortLevel[] {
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

  /**
   * Each attribute a sort reads, its column of an event's least place under it,
   * and the select items that make those columns from links `l`.
   */
  public compilePlaces(
    levels: readonly SortLevel[],
    index: AttributeIndex,
  ): SortPlaces {
    const places = new Map<string, string>();
    const selected: string[] = [];

    for (const level of levels) {
      if (level.kind !== "attribute" || places.has(level.attribute)) {
        continue;
      }

      const pairs = this.listPlaces(level.attribute, index);

      if (pairs.length > 0) {
        const column = `place${String(places.size)}`;
        const whens = pairs.map(
          ([id, place]) =>
            `when l.attribute_id = cast('${id}' as uuid) then cast(${String(place)} as bigint)`,
        );

        places.set(level.attribute, column);
        selected.push(`min(case ${whens.join(" ")} end) as ${column}`);
      }
    }

    return { places, selected };
  }

  /**
   * The levels a query was given, resolved: a field nothing answers to, or a
   * attribute the isSortable flag keeps out, is a bad request.
   */
  public sanitize(
    levels: null | readonly GraphQLData<SortLevelInput>[] | undefined,
    context: Readonly<{
      catalog: MetricCatalog;
      grouped: boolean;
      index: AttributeIndex;
    }>,
  ): SortLevel[] {
    const { index } = context;
    const resolved = (levels ?? []).flatMap(({ field, order }) =>
      this.resolve(
        field,
        order === SortOrder.DESCENDING ? "desc" : "asc",
        context,
      ),
    );

    if (!resolved.some((level) => level.kind === "attribute")) {
      return resolved;
    }

    const blocked = this.attributesService.findBlocked(index, "sort");

    for (const level of resolved) {
      const id =
        level.kind === "attribute"
          ? index.idByKey.get(level.attribute)
          : undefined;

      if (level.kind === "attribute" && id !== undefined && blocked.has(id)) {
        throw new BadRequestException(
          `The attribute ${level.attribute} cannot be sorted by: its isSortable flag is off.`,
        );
      }
    }

    return resolved;
  }
}
