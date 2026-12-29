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

  it("reads each named attribute's links once, among the days' events", () => {
    expect.hasAssertions();

    const binder = new EventsBinder(["2026-03-01", "2026-03-31"]);

    binder.link(["mars", "moon"]);
    binder.link(["mars"]);

    expect(binder.expressions[1]).toBe(
      "links as (select l.calendar_event_id, l.attribute_id from events e join calendar_event_attributes l on l.calendar_event_id = e.id and l.start = e.start where l.attribute_id in (values (cast('mars' as uuid)), (cast('moon' as uuid))))",
    );
  });

  it("gives each link its attribute's place, or the value asked for", () => {
    expect.hasAssertions();

    const binder = new EventsBinder(null);

    expect(binder.link(["mars", "moon"])).toContain(
      "(cast('mars' as uuid), 0), (cast('moon' as uuid), 1)",
    );
    expect(binder.link(["mars"], (id) => `'${id}'`)).toContain(
      "(cast('mars' as uuid), 'mars')",
    );
  });
});
