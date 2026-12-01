import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EventQuerySubmenu } from "./event-query-submenu";

describe(EventQuerySubmenu, () => {
  it("renders nothing when the event has nothing to offer", () => {
    render(
      <EventQuerySubmenu
        icon={null}
        items={{ tags: [], timings: [] }}
        label="Group by"
      />,
    );

    expect(screen.queryByTestId("event-query-submenu")).toBeNull();
  });
});
