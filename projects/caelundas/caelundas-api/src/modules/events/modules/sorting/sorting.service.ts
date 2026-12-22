import { BadRequestException, Injectable } from "@nestjs/common";

import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import {
  NATURAL_COLLATOR,
  TAG_ROOT_PREFIX,
} from "../../../tags/tags.constants";
import { TagsService } from "../../../tags/tags.service";

import {
  EVENT_SORT_KEYS,
  NO_PLACE,
  RESERVED_METRIC_SLUGS,
  SORT_KEYS,
  SORT_SIGNS,
  sortLevelSchema,
} from "./sorting.constants";

import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../../../tags/tags.types";
import type { GroupNode } from "../grouping/grouping.types";
import type {
  EventSortLevelInput,
  SortLevel,
  SortLevelKey,
  SortOrder,
  TagRanks,
} from "./sorting.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isSortable flag: it rejects a sort by a tag it keeps out, compiles
 * the order of events to SQL, and compares groups.
 */
@Injectable()
export class SortingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly naturalOrderService: NaturalOrderService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The order of one level over `matched m`, none when it orders nothing. */
  private compileLevel(
    level: SortLevel,
    alias: string,
    options: Readonly<{
      index: TagIndex;
      names: readonly string[];
      ranks: TagRanks;
    }>,
  ): null | { join?: string; term: string } {
    if (level.key === "name") {
      return options.names.length === 0
        ? null
        : this.toNameOrder(alias, options.names);
    }

    if (level.key === "tag") {
      const places = this.listPlaces(
        level.tag ?? "",
        options.index,
        options.ranks,
      );

      return places.length === 0 ? null : this.toTagOrder(alias, places);
    }

    if (level.key === "duration") {
      return { term: `floor(extract(epoch from (m."end" - m.start)) / 60)` };
    }

    return { term: level.key === "end" ? `m."end"` : "m.start" };
  }

  /** A tag sort's key: the tag's order, or with no tag the groups' own tag order. */
  private readTagKey(tag: null | string | undefined): SortLevelKey {
    return tag === undefined || tag === null ? "order" : "tag";
  }

  /** Orders by name, digits as numbers: each distinct name's place, joined. */
  private toNameOrder(
    alias: string,
    names: readonly string[],
  ): { join: string; term: string } {
    const sorted = names.toSorted((left, right) =>
      NATURAL_COLLATOR.compare(left, right),
    );
    let place = 0;
    const rows = sorted.map((name, index) => {
      place += Number(
        index > 0 &&
          NATURAL_COLLATOR.compare(sorted[index - 1] ?? "", name) !== 0,
      );

      return [`'${name.replaceAll("'", "''")}'`, place] as const;
    });

    return {
      // Left, so an event named since the names were read still shows.
      join: `left join (values ${this.toValues(rows)}) as ${alias}(name, place) on ${alias}.name = m.name`,
      term: `coalesce(${alias}.place, ${String(NO_PLACE)})`,
    };
  }

  /** Orders by the lowest place of a tag each event carries. */
  private toTagOrder(
    alias: string,
    places: readonly (readonly [string, number])[],
  ): { join: string; term: string } {
    const rows = places.map(
      ([id, place]) => [`cast('${id}' as uuid)`, place] as const,
    );

    return {
      join: `left join (select l.calendar_event_id as id, min(v.place) as place from calendar_event_tags l join (values ${this.toValues(rows)}) as v(tag_id, place) on v.tag_id = l.tag_id group by l.calendar_event_id) as ${alias} on ${alias}.id = m.id`,
      term: `coalesce(${alias}.place, ${String(NO_PLACE)})`,
    };
  }

  /** A `values` list of pairs, for a join on the first column. */
  private toValues(rows: readonly (readonly [string, number])[]): string {
    return rows.map(([key, n]) => `(${key}, ${String(n)})`).join(", ");
  }

  // 🌎 Public Methods

  /**
   * How two groups order under one sort level.
   */
  public compareGroup(
    level: SortLevel,
    pair: readonly [GroupNode, GroupNode],
    ranks: TagRanks,
  ): number {
    const [left, right] = pair;
    const sign = SORT_SIGNS[level.direction];

    if (level.key === "name") {
      return (
        sign *
        this.naturalOrderService.compareNaturalPaths(left.label, right.label)
      );
    }

    if (level.key === "order") {
      return (
        sign *
        this.naturalOrderService.compareNaturalPaths(left.rank, right.rank)
      );
    }

    if (level.key === "tag") {
      const tag = level.tag ?? "";

      return (
        sign *
        (ranks.prefixes.has(tag)
          ? (left.places.get(tag) ?? NO_PLACE) -
            (right.places.get(tag) ?? NO_PLACE)
          : 0)
      );
    }

    return sign * (left[level.key] - right[level.key]);
  }

  /**
   * The joins and `order by` terms that order `matched m` by the levels that
   * order events, later levels breaking ties. `names` are the matched events'
   * distinct names, read only by a sort by name.
   */
  public compileOrder(
    levels: readonly SortLevel[],
    options: Readonly<{
      index: TagIndex;
      names: readonly string[];
      ranks: TagRanks;
    }>,
  ): SortOrder {
    const joins: string[] = [];
    const terms: string[] = [];

    for (const level of levels.filter(({ key }) => EVENT_SORT_KEYS.has(key))) {
      const order = this.compileLevel(
        level,
        `s${String(terms.length)}`,
        options,
      );

      if (order === null) {
        continue;
      }

      if (order.join !== undefined) {
        joins.push(order.join);
      }

      terms.push(`${order.term} ${level.direction}`);
    }

    return { joins, terms };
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
      prefixes.set(facet.id, `${facet.name} / `);
      prefixes.set(`tag:${facet.id}`, `${facet.name} / `);

      for (const value of facet.values) {
        ranks.set(value.id, rank);
        prefixes.set(value.id, `${facet.name} / ${value.path} / `);
        rank += 1;
      }
    }

    return { prefixes, ranks };
  }

  /**
   * The levels a query was given, checked: a key the sort lacks or a tag the
   * isSortable flag keeps out is a bad request. Reads the flags only when a
   * level names a tag.
   */
  public sanitize(
    levels: null | readonly EventSortLevelInput[] | undefined,
    index: TagIndex,
  ): SortLevel[] {
    const parsed = (levels ?? []).map((level) => {
      const result = sortLevelSchema.safeParse({
        direction: level.sortDirection,
        key: level.sortKey,
        metric: level.metric,
        tag: level.tag,
      });

      if (!result.success) {
        throw new BadRequestException(
          `A sort level orders by one of ${SORT_KEYS.join(", ")}, asc or desc.`,
        );
      }

      const { key, metric, tag } = result.data;
      const reads: SortLevelKey | undefined =
        key === "tag"
          ? this.readTagKey(tag)
          : RESERVED_METRIC_SLUGS.find((slug) => slug === metric);

      if (reads === undefined) {
        throw new BadRequestException(
          `A sort by metric reads only ${RESERVED_METRIC_SLUGS.join(", ")} on events and groups; other metrics are not available yet.`,
        );
      }

      return {
        direction: result.data.direction ?? "asc",
        key: reads,
        tag: key === "tag" ? (tag ?? undefined) : undefined,
      } satisfies SortLevel;
    });

    if (!parsed.some((level) => level.tag !== undefined)) {
      return parsed;
    }

    const blocked = this.tagsService.findBlocked(index, "sort");

    for (const { tag } of parsed) {
      const id =
        tag === undefined
          ? undefined
          : index.idByKey.get(tag.replace(TAG_ROOT_PREFIX, ""));

      if (id !== undefined && blocked.has(id)) {
        throw new BadRequestException(
          `The tag ${tag} cannot be sorted by: its isSortable flag is off.`,
        );
      }
    }

    return parsed;
  }
}
