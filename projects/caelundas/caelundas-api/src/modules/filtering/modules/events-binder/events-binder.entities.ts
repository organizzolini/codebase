import { QuerySqlBinder } from "@codebase/persistence";

import { EVENT_COLUMNS_SQL, EVENT_LINKS_SQL } from "../../filtering.constants";

import type { DateRange } from "../../filtering.types";
import type { QuerySqlLinkTable, QuerySqlType } from "@codebase/persistence";

// 🧬 Entities

/**
 * Binds one statement of the calendar, and collects what it reads: `events`,
 * those its dates touch, and their links to attributes.
 */
export class EventsBinder extends QuerySqlBinder {
  constructor(private readonly dates: DateRange | null) {
    super();
  }

  /** The attributes bound: every uuid is one. */
  private readonly attributes = new Set<string>();

  /** `events` and their `links`, then what else the statement adds. */
  public override get expressions(): readonly string[] {
    const links = `links as (select l.calendar_event_id, l.attribute_id from events e ${EVENT_LINKS_SQL} where l.attribute_id in (${[...this.attributes].join(", ")}))`;

    return [
      `events as (select ${EVENT_COLUMNS_SQL}, e.note from calendar_events e${this.touched})`,
      ...(this.dates === null || this.attributes.size === 0 ? [] : [links]),
      ...super.expressions,
    ];
  }

  /** The links of the statement's events. */
  public get links(): QuerySqlLinkTable {
    return {
      item: "calendar_event_id",
      // With no dates every link counts, so the events need not narrow them.
      table: this.dates === null ? "calendar_event_attributes" : "links",
      type: "uuid",
      value: "attribute_id",
    };
  }

  /** The days as a condition, which the file statistics prune by. */
  private get touched(): string {
    if (this.dates === null) return "";

    // Checked calendar days, so they are written in.
    const [first, last] = this.dates;

    return ` where e.end_local_day >= cast('${first}' as date) and e.start_local_day <= cast('${last}' as date)`;
  }

  /** The placeholder of a value, an attribute's also naming its links. */
  public override bind(value: number | string, type: QuerySqlType): string {
    const placeholder = super.bind(value, type);
    if (type === "uuid") this.attributes.add(placeholder);

    return placeholder;
  }
}
