import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EventOverflowList } from "./event-overflow-list";

describe(EventOverflowList, () => {
  it("applies its class name", () => {
    render(
      <EventOverflowList
        className="event-overflow-list"
        day="2026-03-12"
        events={[]}
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByTestId("event-overflow-list").className).toBe(
      "event-overflow-list",
    );
  });
});
