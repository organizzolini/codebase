import { Injectable } from "@nestjs/common";

import { WEEKDAY_NAMES } from "../../../../../attributes/attributes.constants";
import { NaturalOrderService } from "../../../../../attributes/modules/natural-order/natural-order.service";
import { OTHER_GROUP_LABEL } from "../../../grouping/grouping.constants";
import { GroupingService } from "../../../grouping/grouping.service";
import { NO_PLACE } from "../../../sorting/sorting.constants";

import {
  NO_ATTRIBUTE_PLACE,
  NUMBER_WORD,
  OTHER_PLACE,
  toBodySql,
  toCaseSql,
  toNumberSql,
  toPartSql,
  WEEK_WORDS,
} from "./group-order.constants";

import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type {
  EventGroupFacet,
  GroupHeading,
} from "../../../grouping/grouping.types";
import type { OrderKey, SortFacet } from "../../../sorting/sorting.types";
import type {
  FacetHeadings,
  GroupOrder,
  GroupOrderOptions,
} from "./group-order.types";

/**
 * Compiles the order of a read's groups over their keys `k0`, `k1`: by each
 * sort facet, then by the groups' own order and key, facet by facet.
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

  /** The values one sort facet orders by, none for an attribute that places no event. */
  private compileFacet(
    facet: SortFacet,
    headings: readonly FacetHeadings[],
    places: ReadonlyMap<string, string>,
  ): string[] {
    if (facet.kind === "metric") {
      return [`"${facet.metric.slug}"`];
    }

    if (facet.kind === "name") {
      return headings.flatMap((heading, at) => this.compileLabel(heading, at));
    }

    if (facet.kind === "group") {
      return headings.flatMap((heading, at) => {
        const key = `k${String(at)}`;
        const own = this.toHeading(heading, key, "own");

        return [
          `coalesce(${own}, case when ${key} = '' then ${String(OTHER_PLACE)} else ${String(NO_ATTRIBUTE_PLACE)} end)`,
          key,
        ];
      });
    }

    if (facet.kind === "attribute") {
      const column = places.get(facet.attribute);

      return column === undefined
        ? []
        : [`coalesce(${column}, ${String(NO_PLACE)})`];
    }

    // A group's duration is a metric, so only these three read a column.
    return [
      facet.kind === "count" || facet.kind === "duration"
        ? "size"
        : `first_${facet.kind}`,
    ];
  }

  /**
   * A label's sort keys: its first word's place, then, for a time key, the
   * month's and the numbers it shows.
   */
  private compileLabel(headings: FacetHeadings, at: number): string[] {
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
    const first = toCaseSql(toPartSql(body, 1), [
      ["'century'", place(NUMBER_WORD)],
      ["'decade'", place(NUMBER_WORD)],
      ["'day'", names(`cast(extract(dow from ${date}) as integer)`, weekdays)],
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
        ["'century'", toNumberSql(body, 2)],
        ["'day'", toNumberSql(body, 4)],
        ["'decade'", toNumberSql(body, 2)],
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

  /** The facet's heading of each attribute it picks, by the attribute's key. */
  private listHeadings(
    facet: EventGroupFacet,
    index: AttributeIndex,
  ): (GroupHeading & { key: string })[] {
    return facet.attributes.flatMap((id) => {
      const key = index.keyById.get(id);

      return key === undefined
        ? []
        : [{ ...this.groupingService.describe(facet, key, index), key }];
    });
  }

  /** Each month's number and name. */
  private listMonths(): [number, string][] {
    return Array.from({ length: 12 }, (_, at) => {
      const key = `month-2000-${String(at + 1).padStart(2, "0")}`;
      const [name = ""] = this.groupingService.formatDerivedKey(key).split(" ");

      return [at + 1, name];
    });
  }

  /** The facet's attribute groups, placed, and every word a label can begin with. */
  private placeHeadings(
    facet: EventGroupFacet,
    index: AttributeIndex,
  ): FacetHeadings {
    const headings = this.listHeadings(facet, index);
    const ranks = this.toPlaces(headings.map(({ rank }) => rank));
    const months = this.listMonths();
    const words = this.toPlaces([
      ...headings.map(({ label }) => label),
      ...months.map(([, name]) => name),
      ...WEEKDAY_NAMES,
      NUMBER_WORD,
      OTHER_GROUP_LABEL,
      WEEK_WORDS,
    ]);
    const attributes = headings.map(({ key, label, rank }) => ({
      key,
      own: ranks.get(rank) ?? NO_ATTRIBUTE_PLACE,
      word: words.get(label) ?? NO_ATTRIBUTE_PLACE,
    }));

    return { attributes, months, words };
  }

  /**
   * An attribute group's place as a `case` of its key, null for a key naming no attribute.
   * A `case`, never a join: that costs memory.
   */
  private toHeading(
    { attributes }: FacetHeadings,
    key: string,
    name: "own" | "word",
  ): string {
    return attributes.length === 0
      ? "cast(null as bigint)"
      : toCaseSql(
          key,
          attributes.map(
            (attribute) =>
              [
                `'${attribute.key.replaceAll("'", "''")}'`,
                String(attribute[name]),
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

  /** The groups' order keys, ending in their own order, facet by facet. */
  public compile(options: GroupOrderOptions): GroupOrder {
    const { grouping, index, places, sort } = options;
    const headings = grouping.map((facet) => this.placeHeadings(facet, index));
    const own: SortFacet = { direction: "asc", kind: "group" };
    const keys: OrderKey[] = [...sort, own].flatMap((facet) =>
      this.compileFacet(facet, headings, places).map((expression) => ({
        direction: facet.direction,
        expression,
      })),
    );
    // A label reads its key's body often, so it is written once.
    const labelled = sort.some((facet) => facet.kind === "name")
      ? grouping.map(
          (_, at) => `${toBodySql(`k${String(at)}`)} as body${String(at)}`,
        )
      : [];

    return { keys, labelled };
  }
}
