import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import { AttributeIconsContext } from "../../../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead-icons.constants";
import { CalendarSymbolsContext } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";

import { TableAttributeCell } from "./table-attribute-cell";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";

const AT = new Date("2026-03-04T15:20:00.000Z");
const RECORD: CalendarEventRecord = createEventRecord({
  attributes: [
    { depth: 0, id: "body", name: "Body", names: ["Body"], path: "body" },
    {
      depth: 1,
      id: "sun",
      name: "Sun",
      names: ["Body", "Sun"],
      path: "body_sun",
    },
    {
      depth: 2,
      id: "venus",
      name: "Venus",
      names: ["Body", "Planet", "Venus"],
      path: "body_venus",
    },
    {
      depth: 1,
      id: "other",
      name: "Other",
      names: ["Body", "Other"],
      path: "body_other",
    },
  ],
  id: "event",
  name: "Event",
  start: AT,
});

describe(TableAttributeCell, () => {
  it("applies its class name", () => {
    render(
      <TableAttributeCell
        className="table-attribute-cell"
        prefix="body"
        record={RECORD}
      />,
    );

    expect(screen.getByTestId("table-attribute-cell").className).toBe(
      "table-attribute-cell",
    );
  });

  it("draws a pill for each attribute, named by its names past the prefix", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <TableAttributeCell
          prefix="body"
          record={RECORD}
        />
      </CalendarSymbolsContext>,
    );

    expect(
      screen
        .getAllByTestId("table-attribute-pill")
        .map((pill) => pill.textContent),
    ).toStrictEqual(["☀️Sun", "♀Planet / Venus", "Other"]);
  });

  it("draws the icon the catalog gave an attribute, beside its name", () => {
    render(
      <AttributeIconsContext value={new Map([["other", "globe"]])}>
        <TableAttributeCell
          prefix="body"
          record={RECORD}
        />
      </AttributeIconsContext>,
    );

    const body = screen.getAllByTestId("table-attribute-pill")[2];

    expect(
      body?.querySelector("[data-testid='attribute-icon']"),
    ).not.toBeNull();
  });

  it("sits each attribute in an opaque pill", () => {
    render(
      <TableAttributeCell
        prefix="body"
        record={RECORD}
      />,
    );

    expect(
      screen.getAllByTestId("table-attribute-pill")[0]?.className,
    ).toContain("bg-background");
  });

  it("draws nothing for a path the event has no attribute beneath", () => {
    render(
      <TableAttributeCell
        prefix="zodiac"
        record={RECORD}
      />,
    );

    expect(screen.queryByTestId("table-attribute-pill")).toBeNull();
  });
});
