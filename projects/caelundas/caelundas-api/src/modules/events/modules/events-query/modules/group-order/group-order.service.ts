import { Injectable } from "@nestjs/common";

import { DURATION_BUCKETS } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { NaturalOrderService } from "../../../../../tags/modules/natural-order/natural-order.service";
import {
  OTHER_GROUP_LABEL,
  WEEKDAY_NAMES,
} from "../../../grouping/grouping.constants";
import { GroupingService } from "../../../grouping/grouping.service";
import { NO_PLACE } from "../../../sorting/sorting.constants";

import {
  NO_TAG_PLACE,
  NUMBER_WORD,
  OTHER_PLACE,
  toBodySql,
  toCaseSql,
  toNumberSql,
  toPartSql,
  WEEK_WORDS,
} from "./group-order.constants";

import type { TagIndex } from "../../../../../tags/tags.types";
import type {
  EventGroupLevel,
  GroupHeading,
} from "../../../grouping/grouping.types";
import type { OrderKey, SortLevel } from "../../../sorting/sorting.types";
import type {
  GroupOrder,
  GroupOrderOptions,
  LevelHeadings,
} from "./group-order.types";

/**
 * Compiles the order of a read's groups over their keys `k0`, `k1`: by each
 * sort level, then by the groups' own order and key, level by level.
 */
@Injectable()
export class GroupOrderService {
  // 🏗 Dependency Injection

  constructor(
    private readonly groupingService: GroupingService,
    private readonly naturalOrderService: NaturalOrderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * A label's sort keys: its first word's place, then, for a time key, the
   * month's and the numbers it shows.
   */
  private compileLabel(headings: LevelHeadings, at: number): string[] {
    const { months, words } = headings;
    const key = `k${String(at)}`;
    const body = `body${String(at)}`;
    const place = (word: string): string => String(words.get(word));
    const names = (
      subject: string,
      list: readonly (readonly [number, string])[],
    ): string =>
      toCaseSql(
        subject,
        list.map(([when, name]) => [when, place(name)]),
      );
    const month = names(toNumberSql(body, 3), months);
    const weekdays = [...WEEKDAY_NAMES.entries()];
    const date = `cast(${toPartSql(body, 2)} || '-' || ${toPartSql(body, 3)} || '-' || ${toPartSql(body, 4)} as date)`;
    const buckets = DURATION_BUCKETS.map(
      ({ value }) => [`'${value}'`, place(value)] as const,
    );
    const first = toCaseSql(toPartSql(body, 1), [
      ["'day'", names(`cast(extract(dow from ${date}) as integer)`, weekdays)],
      ["'duration'", toCaseSql(toPartSql(body, 2), buckets)],
      ["'hour'", place(NUMBER_WORD)],
      ["'month'", month],
      ["'week'", place(WEEK_WORDS)],
      ["'weekday'", names(toNumberSql(body, 2), weekdays)],
      ["'year'", place(NUMBER_WORD)],
    ]);
    const numbered = (pairs: [string, string][]): string =>
      toCaseSql(toPartSql(body, 1), pairs, "0");

    return [
      `coalesce(${this.toHeading(headings, key, "word")}, case when ${key} = '' then ${place(OTHER_GROUP_LABEL)} else ${first} end)`,
      numbered([
        ["'day'", month],
        ["'week'", month],
      ]),
      numbered([
        ["'day'", toNumberSql(body, 4)],
        ["'hour'", `(${toNumberSql(body, 2)} + 11) % 12 + 1`],
        ["'month'", toNumberSql(body, 2)],
        ["'week'", toNumberSql(body, 4)],
        ["'year'", toNumberSql(body, 2)],
      ]),
      numbered([
        ["'day'", toNumberSql(body, 2)],
        ["'hour'", `cast(${toNumberSql(body, 2)} >= 12 as integer)`],
        ["'week'", toNumberSql(body, 2)],
      ]),
    ];
  }

  /** The values one sort level orders by, none for a tag that places no event. */
  private compileLevel(
    level: SortLevel,
    headings: readonly LevelHeadings[],
    places: ReadonlyMap<string, string>,
  ): string[] {
    if (level.kind === "metric") {
      return [`"${level.metric.slug}"`];
    }

    if (level.kind === "name") {
      return headings.flatMap((heading, at) => this.compileLabel(heading, at));
    }

    if (level.kind === "group") {
      return headings.flatMap((heading, at) => {
        const key = `k${String(at)}`;
        const own = this.toHeading(heading, key, "own");

        return [
          `coalesce(${own}, case when ${key} = '' then ${String(OTHER_PLACE)} else ${String(NO_TAG_PLACE)} end)`,
          key,
        ];
      });
    }

    if (level.kind === "tag") {
      const column = places.get(level.tag);

      return column === undefined
        ? []
        : [`coalesce(${column}, ${String(NO_PLACE)})`];
    }

    // A group's duration is a metric, so only these three read a column.
    return [
      level.kind === "count" || level.kind === "duration"
        ? "size"
        : `first_${level.kind}`,
    ];
  }

  /** The level's heading of each tag with a path at it, by the tag's key. */
  private listHeadings(
    level: EventGroupLevel,
    index: TagIndex,
  ): (GroupHeading & { key: string })[] {
    return (
      [...index.idByKey.keys()]
        .map((key) => ({
          ...this.groupingService.describe(level, key, index),
          key,
        }))
        // A tag with a path ranks by it, not by its key.
        .filter(({ key, rank }) => rank !== key)
    );
  }

  /** Each month's number and name. */
  private listMonths(): [number, string][] {
    return Array.from({ length: 12 }, (_, at) => {
      const key = `month_2000_${String(at + 1).padStart(2, "0")}`;
      const [name = ""] = this.groupingService.formatDerivedKey(key).split(" ");

      return [at + 1, name];
    });
  }

  /** The level's tag groups, placed, and every word a label can begin with. */
  private placeHeadings(
    level: EventGroupLevel,
    index: TagIndex,
  ): LevelHeadings {
    const headings = this.listHeadings(level, index);
    const ranks = this.toPlaces(headings.map(({ rank }) => rank));
    const months = this.listMonths();
    const words = this.toPlaces([
      ...headings.map(({ label }) => label),
      ...months.map(([, name]) => name),
      ...WEEKDAY_NAMES,
      ...DURATION_BUCKETS.map(({ value }) => value),
      NUMBER_WORD,
      OTHER_GROUP_LABEL,
      WEEK_WORDS,
    ]);
    const tags = headings.map(({ key, label, rank }) => ({
      key,
      own: ranks.get(rank) ?? NO_TAG_PLACE,
      word: words.get(label) ?? NO_TAG_PLACE,
    }));

    return { months, tags, words };
  }

  /**
   * A tag group's place as a `case` of its key, null for a key naming no tag.
   * A `case`, never a join: that costs memory.
   */
  private toHeading(
    { tags }: LevelHeadings,
    key: string,
    name: "own" | "word",
  ): string {
    return tags.length === 0
      ? "cast(null as bigint)"
      : toCaseSql(
          key,
          tags.map(
            (tag) =>
              [
                `'${tag.key.replaceAll("'", "''")}'`,
                String(tag[name]),
              ] as const,
          ),
        );
  }

  /** Each text's place in natural order, equal ones sharing it. */
  private toPlaces(texts: readonly string[]): Map<string, number> {
    const places = new Map<string, number>();
    let previous: string | undefined;
    let place = 0;

    for (const text of texts.toSorted((left, right) =>
      this.naturalOrderService.compareNaturalPaths(left, right),
    )) {
      if (
        previous === undefined ||
        this.naturalOrderService.compareNaturalPaths(previous, text) !== 0
      ) {
        place += 1;
      }

      places.set(text, place);
      previous = text;
    }

    return places;
  }

  // 🌎 Public Methods

  /** The groups' order keys, ending in their own order, level by level. */
  public compile(options: GroupOrderOptions): GroupOrder {
    const { grouping, index, places, sort } = options;
    const headings = grouping.map((level) => this.placeHeadings(level, index));
    const own: SortLevel = { direction: "asc", kind: "group" };
    const keys: OrderKey[] = [...sort, own].flatMap((level) =>
      this.compileLevel(level, headings, places).map((expression) => ({
        direction: level.direction,
        expression,
      })),
    );
    // A label reads its key's body often, so it is written once.
    const labelled = sort.some((level) => level.kind === "name")
      ? grouping.map(
          (_, at) => `${toBodySql(`k${String(at)}`)} as body${String(at)}`,
        )
      : [];

    return { keys, labelled };
  }
}
