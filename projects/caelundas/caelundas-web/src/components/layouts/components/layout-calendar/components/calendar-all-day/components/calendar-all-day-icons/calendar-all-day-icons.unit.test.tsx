import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarGroupsHarness } from "../../../../../../../../../testing/calendar/calendar-groups";

import { CalendarAllDayIcons } from "./calendar-all-day-icons";

import type { ReactNode } from "react";

/**
 * Gives the icons the layout's shared groups.
 */
function wrapper({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return <CalendarGroupsHarness groups={[]}>{children}</CalendarGroupsHarness>;
}

describe(CalendarAllDayIcons, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllDayIcons
        className="calendar-all-day-icons"
        groups={[]}
        place="all-day/2026-03-03"
        timeZone="UTC"
      />,
      { wrapper },
    );

    expect(screen.getByTestId("calendar-all-day-icons").className).toBe(
      "calendar-all-day-icons",
    );
  });
});
