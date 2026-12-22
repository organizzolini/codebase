import { Injectable } from "@nestjs/common";

import { DURATION_BUCKETS } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import {
  EMPTY_VALUES,
  PERIOD_AGGREGATES,
} from "../../../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { NaturalOrderService } from "../../../../../tags/modules/natural-order/natural-order.service";
import {
  OTHER_GROUP_LABEL,
  WEEKDAY_NAMES,
} from "../../../grouping/grouping.constants";
import { GroupingService } from "../../../grouping/grouping.service";
import { NO_PLACE } from "../../../sorting/sorting.constants";

import {
  KEY_BODY_SQL,
  MEASURED_COLUMNS,
  NUMBER_WORD,
  OTHER_PLACE,
  toCaseSql,
  toNumberSql,
  toPartSql,
  NO_TAG_PLACE,
  WEEK_WORDS,
} from "./group-order.constants";

import type {
  AggregateKind,
  CatalogMeasure,
} from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type {
  EventGroupLevel,
  GroupHeading,
} from "../../../grouping/grouping.types";
import type { GroupSortLevel, SortOrder } from "../../../sorting/sorting.types";
import type { GroupOrderOptions, TagPlace } from "./group-order.types";

/**
 * Compiles the order of a read's groups over `measured`: by each sort level,
 * then by the groups' own order and key, as their headings would order them.
 */
@Injectable()
export class GroupOrderService {
  // 🏗 Dependency Injection

  constructor(
    private readonly groupingService: GroupingService,
    private readonly measuresService: MeasuresService,
    private readonly naturalOrderService: NaturalOrderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * A label's sort keys: its first word's place, then, for a time key, the
   * month's and the numbers it shows.
   */
  private compileLabel(words: ReadonlyMap<string, number>): string[] {
    const place = (word: string): string => String(words.get(word));
    const names = (
      subject: string,
      list: readonly (readonly [number, string])[],
    ): string =>
      toCaseSql(
        subject,
        list.map(([at, name]) => [at, place(name)]),
      );
    const month = names(toNumberSql(3), this.listMonths());
    const weekdays = [...WEEKDAY_NAMES.entries()];
    const date = `cast(${toPartSql(2)} || '-' || ${toPartSql(3)} || '-' || ${toPartSql(4)} as date)`;
    const buckets = DURATION_BUCKETS.map(
      ({ value }) => [`'${value}'`, place(value)] as const,
    );
    const first = toCaseSql(toPartSql(1), [
      ["'day'", names(`cast(extract(dow from ${date}) as integer)`, weekdays)],
      ["'duration'", toCaseSql(toPartSql(2), buckets)],
      ["'hour'", place(NUMBER_WORD)],
      ["'month'", month],
      ["'week'", place(WEEK_WORDS)],
      ["'weekday'", names(toNumberSql(2), weekdays)],
      ["'year'", place(NUMBER_WORD)],
    ]);
    const numbered = (pairs: [string, string][]): string =>
      toCaseSql(toPartSql(1), pairs, "0");

    return [
      `coalesce(m.word, case when m.k = '=' then ${place(OTHER_GROUP_LABEL)} else ${first} end)`,
      numbered([
        ["'day'", month],
        ["'week'", month],
      ]),
      numbered([
        ["'day'", toNumberSql(4)],
        ["'hour'", `(${toNumberSql(2)} + 11) % 12 + 1`],
        ["'month'", toNumberSql(2)],
        ["'week'", toNumberSql(4)],
        ["'year'", toNumberSql(2)],
      ]),
      numbered([
        ["'day'", toNumberSql(2)],
        ["'hour'", `cast(${toNumberSql(2)} >= 12 as integer)`],
        ["'week'", toNumberSql(2)],
      ]),
    ];
  }

  /** The values one level orders by, none for a tag that places no event. */
  private compileLevel(
    level: GroupSortLevel,
    options: GroupOrderOptions,
    words: ReadonlyMap<string, number>,
  ): string[] {
    if (level.kind === "catalog-metric") {
      return [this.compileMetric(level, options)];
    }

    const { key, tag = "" } = level.level;

    if (key === "name") {
      return this.compileLabel(words);
    }

    if (key === "order") {
      return [
        `coalesce(m.own, case when m.k = '=' then ${String(OTHER_PLACE)} else ${String(NO_TAG_PLACE)} end)`,
        "m.k",
      ];
    }

    if (key === "tag") {
      const column = options.columns.get(`place:${tag}`);

      return column === undefined
        ? []
        : [`coalesce(m.${column}, ${String(NO_PLACE)})`];
    }

    return [`coalesce(m.${MEASURED_COLUMNS[key]}, 0)`];
  }

  /** A metric over a group's measured columns, as the answer computes it. */
  private compileMetric(
    level: Extract<GroupSortLevel, { kind: "catalog-metric" }>,
    options: GroupOrderOptions,
  ): string {
    const { catalog, columns, group } = options;
    const toValue = (key: string, kind: AggregateKind): string => {
      const empty = `cast(${String(EMPTY_VALUES[kind])} as double precision)`;
      const column = columns.get(key);

      return column === undefined ? empty : `coalesce(m.${column}, ${empty})`;
    };
    const read = ({ aggregate, slug }: CatalogMeasure): string => {
      const period = group.isSpanned ? PERIOD_AGGREGATES[slug] : undefined;
      const plain = toValue(slug, aggregate);

      return period === undefined
        ? plain
        : `case when substr(m.k, 2, 7) = 'during_' then ${toValue(`period:${slug}`, period)} else ${plain} end`;
    };

    return this.measuresService.compileExpression(
      level.metric.expression,
      catalog,
      read,
    );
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
  ): { tags: TagPlace[]; words: ReadonlyMap<string, number> } {
    const headings = this.listHeadings(level, index);
    const ranks = this.toPlaces(headings.map(({ rank }) => rank));
    const words = this.toPlaces([
      ...headings.map(({ label }) => label),
      ...this.listMonths().map(([, name]) => name),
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

    return { tags, words };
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

  /**
   * The groups of `measured`, each with its tag's places, or its key's body
   * where it names no tag.
   */
  private toSource(tags: readonly TagPlace[]): string {
    const rows = tags.map(
      ({ key, own, word }) =>
        `(cast('${key.replaceAll("'", "''")}' as text), ${String(own)}, ${String(word)})`,
    );
    const [columns, join] =
      rows.length === 0
        ? ["cast(null as bigint) as own, cast(null as bigint) as word", ""]
        : [
            "v.own, v.word",
            ` left join (values ${rows.join(", ")}) as v(key, own, word) on v.key = substr(m.k, 2)`,
          ];
    const grouped = `select m.*, ${columns} from measured m${join} where m.k <> ''`;

    return `(select j.*, case when j.own is null then ${KEY_BODY_SQL} end as body from (${grouped}) j)`;
  }

  // 🌎 Public Methods

  /**
   * The groups with their sort values, and their order over an alias `o`.
   * Nulls order last in both directions; ties go by own order, then key.
   */
  public compile(options: GroupOrderOptions): {
    order: string;
    relation: string;
  } {
    const { group, index, levels } = options;
    const { tags, words } = this.placeHeadings(group.level, index);
    const own: GroupSortLevel = {
      kind: "standard",
      level: { direction: "asc", key: "order" },
    };
    const keys: SortOrder[] = [...levels, own].flatMap((level) => {
      const { direction } = level.kind === "standard" ? level.level : level;

      return this.compileLevel(level, options, words).map((expression) => ({
        direction,
        expression,
      }));
    });
    const selected = keys.map(
      ({ expression }, at) => `${expression} as o${String(at)}`,
    );
    const order = [
      ...keys.map(
        ({ direction }, at) => `o.o${String(at)} ${direction} nulls last`,
      ),
      "o.id",
    ].join(", ");

    return {
      order,
      relation: `select m.k as id, ${selected.join(", ")} from ${this.toSource(tags)} m`,
    };
  }
}
