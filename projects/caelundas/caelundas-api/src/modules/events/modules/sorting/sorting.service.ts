import { BadRequestException, Injectable } from "@nestjs/common";

import { SortOrder } from "@codebase/interface";

import { AttributesService } from "../../../attributes/attributes.service";
import { toDurationSql } from "../../../filtering/modules/event-filter-sql/event-filter-sql.constants";
import { METRIC_ALIASES } from "../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";

import {
  EVENT_SORT_KINDS,
  NO_PLACE,
  RESERVED_SORT_FIELDS,
} from "./sorting.constants";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { MetricCatalog } from "../../../metrics/modules/measures/measures.types";
import type { OrderKey, SortDirection, SortLevel } from "./sorting.types";
import type { GraphQLData, SortLevelInput } from "@codebase/interface";

/**
 * Resolves what each sort level orders by, rejecting an attribute whose isSortable
 * flag is off, and compiles the order of events to SQL.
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

  /** The order of one level over `matched m`, none when it orders nothing. */
  private compileLevel(
    level: SortLevel,
    places: ReadonlyMap<string, string>,
  ): null | string {
    if (level.kind === "attribute") {
      const column = places.get(level.attribute);

      return column === undefined
        ? null
        : `coalesce(p.${column}, ${String(NO_PLACE)})`;
    }

    if (level.kind === "duration") {
      return toDurationSql("m");
    }

    // By code point, as the analytical engine orders text.
    if (level.kind === "name") {
      return "m.name";
    }

    return level.kind === "end" ? `m."end"` : "m.start";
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
   * The keys that order `matched m` by the levels that order events, later
   * keys breaking ties; `places` names each sort attribute's column in `p`.
   */
  public compileOrder(
    levels: readonly SortLevel[],
    places: ReadonlyMap<string, string>,
  ): OrderKey[] {
    return levels
      .filter(({ kind }) => EVENT_SORT_KINDS.has(kind))
      .flatMap((level) => {
        const expression = this.compileLevel(level, places);

        return expression === null
          ? []
          : [{ direction: level.direction, expression }];
      });
  }

  /**
   * The place of each value of a sort's field, in rank order; none for a value.
   */
  public listPlaces(
    attribute: string,
    index: AttributeIndex,
  ): [string, number][] {
    const values = index.children.get(index.idByKey.get(attribute) ?? "") ?? [];

    return values.map((id, place) => [id, place]);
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
