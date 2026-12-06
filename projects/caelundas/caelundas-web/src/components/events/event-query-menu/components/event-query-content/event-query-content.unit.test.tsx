import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContextMenu } from "@codebase/presentation";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../testing/calendar/calendar-event-query";

import { EventQueryContent } from "./event-query-content";

describe(EventQueryContent, () => {
  it("lists the three submenus of an event", () => {
    render(
      <ContextMenu open>
        <EventQueryContent
          event={QUERY_EVENT}
          query={createQueryValue()}
        />
      </ContextMenu>,
    );

    expect(
      screen
        .getAllByTestId("event-query-submenu")
        .map((node) => node.textContent),
    ).toStrictEqual(["Group by", "Sort by", "Filter by"]);
  });
});
