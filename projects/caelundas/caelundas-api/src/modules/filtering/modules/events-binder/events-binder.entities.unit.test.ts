import { describe, expect, it } from "vitest";

import { EventsBinder } from "./events-binder.entities";

describe(EventsBinder, () => {
  it("reads the events alone while nothing names an attribute", () => {
    expect.hasAssertions();

    const { expressions } = new EventsBinder(null);

    expect(expressions).toHaveLength(1);
    expect(expressions[0]).toMatch(
      /^events as \(select .* from calendar_events e\)$/u,
    );
  });

  it("reads the links of the days' events to the attributes bound", () => {
    expect.hasAssertions();

    const binder = new EventsBinder(["2026-03-01", "2026-03-31"]);

    binder.bind("mars", "uuid");
    binder.bind("moon", "uuid");
    binder.bind("mars", "uuid");
    binder.bind("text", "text");

    expect(binder.links.table).toBe("links");
    expect(binder.expressions[1]).toBe(
      "links as (select l.calendar_event_id, l.attribute_id from events e join calendar_event_attributes l on l.calendar_event_id = e.id and l.start = e.start where l.attribute_id in ($1::text::uuid, $2::text::uuid))",
    );
  });

  it("reads every link where no days narrow the events", () => {
    expect.hasAssertions();

    const binder = new EventsBinder(null);

    binder.bind("mars", "uuid");

    expect(binder.links.table).toBe("calendar_event_attributes");
    expect(binder.expressions).toHaveLength(1);
  });
});
