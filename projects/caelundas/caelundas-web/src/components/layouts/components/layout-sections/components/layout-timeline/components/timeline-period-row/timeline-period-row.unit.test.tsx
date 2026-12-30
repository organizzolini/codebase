import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Gantt, GanttView } from "@codebase/presentation";

import { TimelinePeriodRow } from "./timeline-period-row";

import type { TimelineScale } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

/** The Gantt whose header the row joins. */
function GanttWrapper({
  children,
  scale = "month",
}: Readonly<{ children: ReactNode; scale?: TimelineScale }>): ReactNode {
  return (
    <Gantt
      date={new Date("2026-12-15T12:00:00.000Z")}
      events={[]}
      resources={[]}
      scale={scale}
      timeZone="UTC"
    >
      <GanttView />
      {children}
    </Gantt>
  );
}

/** What each row says inside the Gantt's header, top to bottom. */
function readRows(): (null | string)[] {
  return [
    ...document.querySelectorAll(
      "[data-slot=gantt-timeline-header] [data-slot=timeline-periods]",
    ),
  ].map((row) => row.textContent);
}

function ui(scale: TimelineScale): ReactNode {
  return (
    <GanttWrapper scale={scale}>
      <TimelinePeriodRow
        scale={scale}
        timeZone="UTC"
      />
    </GanttWrapper>
  );
}

describe(TimelinePeriodRow, () => {
  it("applies its class name", () => {
    render(
      <TimelinePeriodRow
        className="timeline-period-row"
        scale="month"
        timeZone="UTC"
      />,
      { wrapper: GanttWrapper },
    );

    expect(screen.getByTestId("timeline-period-row").className).toBe(
      "timeline-period-row",
    );
  });

  it("joins the Gantt's header, and again in the one each scale draws", () => {
    const { rerender } = render(ui("month"));

    expect(readRows()).toStrictEqual(["December 2026"]);

    rerender(ui("year"));

    expect(readRows()).toStrictEqual(["2026", "H1 2026H2 2026"]);

    rerender(ui("day"));

    expect(readRows()).toStrictEqual([]);

    rerender(ui("week"));

    expect(readRows()).toStrictEqual(["December 2026"]);
  });
});
