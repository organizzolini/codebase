import { Injectable } from "@nestjs/common";

import { END_HOUR_SQL } from "../../../../../filtering/filtering.constants";
import { CALENDAR_GROUP_IDS, END_FIELD_PREFIX } from "../../grouping.constants";

import { DAY_PERIODS } from "./grouping-map.constants";

import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { EventsBinder } from "../../../../../filtering/modules/events-binder/events-binder.entities";
import type { EventGroupLevel } from "../../grouping.types";
import type { QuerySqlMap, QuerySqlStorage } from "@codebase/persistence";

/**
 * Says how each grouping level is stored, for the shared query builder: an
 * attribute by its links, and a time period as a key of the event's days.
 */
@Injectable()
export class GroupingMapService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The key of the period a day expression falls in. */
  private keyOf(
    period: (typeof DAY_PERIODS)[number],
    day: string,
    prefix: string,
  ): string {
    const text = `cast(${day} as text)`;
    const value: Readonly<Record<typeof period, string>> = {
      century: `substr(${text}, 1, 2) || '00'`,
      day: text,
      decade: `substr(${text}, 1, 3) || '0'`,
      month: `substr(${text}, 1, 7)`,
      week: `cast(${day} - cast(extract(dow from ${day}) as integer) as text)`,
      weekday: `cast(cast(extract(dow from ${day}) as integer) as text)`,
      year: `substr(${text}, 1, 4)`,
    };

    return `'${prefix}${period}-' || ${value[period]}`;
  }

  /** The events carrying each attribute the level names. */
  private toLinked(
    { attributes }: EventGroupLevel,
    index: AttributeIndex,
    binder: EventsBinder,
  ): QuerySqlStorage {
    const known = attributes.filter((id) => index.keyById.has(id));

    return {
      idsOf: (key) => {
        const id = index.idByKey.get(key);

        return id === undefined ? [] : [id];
      },
      item: "calendar_event_id",
      kind: "link",
      table: binder.name(known),
      type: "uuid",
      value: "attribute_id",
      values: known.flatMap((id) => index.keyById.get(id) ?? []),
    };
  }

  /** The one time key an event's start or end gives; none for an open edge. */
  private toTimeKey(field: string): QuerySqlStorage | undefined {
    const id = CALENDAR_GROUP_IDS.find((candidate) => candidate === field);

    if (id === undefined) return undefined;

    const ended = id.startsWith(END_FIELD_PREFIX);
    const prefix = ended ? END_FIELD_PREFIX : "";
    const name = ended ? id.slice(END_FIELD_PREFIX.length) : id;
    const hour = ended ? END_HOUR_SQL : "e.start_local_hour";
    const column = `e.${ended ? "end" : "start"}_local_day`;
    // Only the hour is left once no day period matches.
    const period = DAY_PERIODS.find((candidate) => candidate === name);
    const key =
      period === undefined
        ? `'${prefix}hour-' || lpad(cast(cast(${hour} as integer) as text), 2, '0')`
        : this.keyOf(period, column, prefix);

    return {
      kind: "column",
      sql: `case when isfinite(${column}) then ${key} end`,
      type: "text",
    };
  }

  // 🌎 Public Methods

  /** The map of a grouping's levels over `filtering e`, each by its field. */
  public mapOf(
    grouping: readonly EventGroupLevel[],
    index: AttributeIndex,
    binder: EventsBinder,
  ): QuerySqlMap {
    return {
      items: { from: "filtering e", id: "e.id" },
      read: (field) => {
        const level = grouping.find((candidate) => candidate.field === field);

        return level === undefined || level.attributes.length === 0
          ? this.toTimeKey(field)
          : this.toLinked(level, index, binder);
      },
      ties: ["e.id"],
    };
  }
}
