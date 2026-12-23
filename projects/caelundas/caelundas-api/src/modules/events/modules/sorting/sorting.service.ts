import { BadRequestException, Injectable } from "@nestjs/common";

import { SortOrder } from "@codebase/interface";

import { toDurationSql } from "../../../filtering/modules/event-filter-sql/event-filter-sql.constants";
import { METRIC_ALIASES } from "../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { PATH_SEPARATOR } from "../../../tags/tags.constants";
import { TagsService } from "../../../tags/tags.service";

import {
  EVENT_SORT_KINDS,
  NO_PLACE,
  RESERVED_SORT_FIELDS,
} from "./sorting.constants";

import type { MetricCatalog } from "../../../metrics/modules/measures/measures.types";
import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../../../tags/tags.types";
import type {
  OrderKey,
  SortDirection,
  SortLevel,
  TagRanks,
} from "./sorting.types";
import type { GraphQLData, SortLevelInput } from "@codebase/interface";

/**
 * Resolves what each sort level orders by, rejecting a tag whose isSortable
 * flag is off, and compiles the order of events to SQL.
 */
@Injectable()
export class SortingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly measuresService: MeasuresService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The order of one level over `matched m`, none when it orders nothing. */
  private compileLevel(
    level: SortLevel,
    places: ReadonlyMap<string, string>,
  ): null | string {
    if (level.kind === "tag") {
      const column = places.get(level.tag);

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
        : `Unknown tag "${field}": a sort level orders by ${RESERVED_SORT_FIELDS.join(", ")}, a tag key, or a metric when grouped.`,
    );
  }

  /** What one field names: a reserved field, then a tag, then a metric. */
  private resolve(
    field: string,
    direction: SortDirection,
    context: Readonly<{
      catalog: MetricCatalog;
      grouped: boolean;
      index: TagIndex;
    }>,
  ): SortLevel[] {
    const { catalog, grouped, index } = context;
    const reserved = RESERVED_SORT_FIELDS.find((name) => name === field);

    // A group's duration is the catalog's total, clipped in a During group.
    if (reserved !== undefined && !(grouped && reserved === "duration")) {
      return [{ direction, kind: reserved }];
    }

    if (reserved === undefined && index.idByKey.has(field)) {
      return [{ direction, kind: "tag", tag: field }];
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
   * keys breaking ties; `places` names each sort tag's column in `p`.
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
   * Each tag's place under a sort's tag: the least place of any of its paths
   * beneath it. A tag with none is left out.
   */
  public listPlaces(
    tag: string,
    index: TagIndex,
    ranks: TagRanks,
  ): [string, number][] {
    const prefix = ranks.prefixes.get(tag);

    if (prefix === undefined) {
      return [];
    }

    const places: [string, number][] = [];

    for (const [id, paths] of index.paths) {
      const beneath = paths
        .filter(({ path }) => path.startsWith(prefix))
        .map(({ tagKey }) => ranks.ranks.get(tagKey) ?? NO_PLACE);

      if (beneath.length > 0) {
        places.push([id, Math.min(...beneath)]);
      }
    }

    return places;
  }

  /**
   * How tags rank when sorting by a tag: each tag's place in tree order, and
   * the path prefix beneath each root and tag.
   */
  public rank(facets: readonly GraphQLData<EventFacetEntity>[]): TagRanks {
    const prefixes = new Map<string, string>();
    const ranks = new Map<string, number>();
    let rank = 0;

    for (const facet of facets) {
      prefixes.set(facet.id, `${facet.slug}${PATH_SEPARATOR}`);

      for (const value of facet.values) {
        ranks.set(value.id, rank);
        prefixes.set(
          value.id,
          `${facet.slug}${PATH_SEPARATOR}${value.path}${PATH_SEPARATOR}`,
        );
        rank += 1;
      }
    }

    return { prefixes, ranks };
  }

  /**
   * The levels a query was given, resolved: a field nothing answers to, or a
   * tag the isSortable flag keeps out, is a bad request.
   */
  public sanitize(
    levels: null | readonly GraphQLData<SortLevelInput>[] | undefined,
    context: Readonly<{
      catalog: MetricCatalog;
      grouped: boolean;
      index: TagIndex;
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

    if (!resolved.some((level) => level.kind === "tag")) {
      return resolved;
    }

    const blocked = this.tagsService.findBlocked(index, "sort");

    for (const level of resolved) {
      const id =
        level.kind === "tag" ? index.idByKey.get(level.tag) : undefined;

      if (level.kind === "tag" && id !== undefined && blocked.has(id)) {
        throw new BadRequestException(
          `The tag ${level.tag} cannot be sorted by: its isSortable flag is off.`,
        );
      }
    }

    return resolved;
  }
}
