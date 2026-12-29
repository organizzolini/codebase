import { QuerySqlBinder } from "@codebase/persistence";

import { EVENT_COLUMNS_SQL, EVENT_LINKS_SQL } from "../../filtering.constants";

import type { DateRange } from "../../filtering.types";

// 🧬 Entities

/**
 * Binds one statement of the calendar, and collects what it reads: `events`,
 * those its dates touch, and `links`, theirs to the attributes it names.
 */
export class EventsBinder extends QuerySqlBinder {
  constructor(private readonly dates: DateRange | null) {
    super();
  }

  private readonly named = new Set<string>();

  /** `events` and `links`, then what else the statement adds. */
  public override get expressions(): readonly string[] {
    const attributes = [...this.named].map((id) => `(cast('${id}' as uuid))`);
    // With no dates every link counts, so the events need not narrow them.
    const source =
      this.dates === null
        ? "calendar_event_attributes l"
        : `events e ${EVENT_LINKS_SQL}`;
    const links = `select l.calendar_event_id, l.attribute_id from ${source} where l.attribute_id in (values ${attributes.join(", ")})`;

    return [
      `events as (select ${EVENT_COLUMNS_SQL}, e.note from calendar_events e${this.touched})`,
      ...(this.named.size === 0 ? [] : [`links as (${links})`]),
      ...super.expressions,
    ];
  }

  /** The days as a condition, which the file statistics prune by. */
  private get touched(): string {
    if (this.dates === null) return "";

    // Checked calendar days, so they are written in.
    const [first, last] = this.dates;

    return ` where e.end_local_day >= cast('${first}' as date) and e.start_local_day <= cast('${last}' as date)`;
  }

  /** The links `l` to the attributes, each beside its place as `v.value`. */
  public link(attributes: readonly string[]): string {
    const values = attributes.map(
      (id, place) => `(cast('${id}' as uuid), ${String(place)})`,
    );

    return `${this.name(attributes)} l join (values ${values.join(", ")}) as v(attribute_id, value) on v.attribute_id = l.attribute_id`;
  }

  /** The relation of the events' links, holding those to the attributes. */
  public name(attributes: readonly string[]): string {
    for (const id of attributes) this.named.add(id);

    return "links";
  }
}
