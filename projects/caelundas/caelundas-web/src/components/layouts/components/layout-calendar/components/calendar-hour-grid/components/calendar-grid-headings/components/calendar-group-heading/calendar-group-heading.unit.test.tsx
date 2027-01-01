import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { groupNode } from "../../../../../../../../../../../testing/calendar/calendar-builders";
import {
  MetricCatalogFixture,
  renderWithCatalog,
} from "../../../../../../../../../../../testing/metrics/metric-catalog";

import { CalendarGroupHeading } from "./calendar-group-heading";

describe(CalendarGroupHeading, () => {
  it("applies its class name", () => {
    render(
      <CalendarGroupHeading
        className="calendar-group-heading"
        group={undefined}
      />,
      { wrapper: MetricCatalogFixture },
    );

    expect(screen.getByTestId("calendar-group-heading").className).toBe(
      "calendar-group-heading",
    );
    expect(screen.getByTestId("calendar-group-heading").textContent).toBe("");
  });

  it("names its group and counts its events", () => {
    renderWithCatalog(
      <CalendarGroupHeading
        group={groupNode({ count: 3, id: "Aries", label: "Aries" })}
      />,
    );

    expect(screen.getByTestId("calendar-group-heading").textContent).toBe(
      "Aries3",
    );
  });
});
