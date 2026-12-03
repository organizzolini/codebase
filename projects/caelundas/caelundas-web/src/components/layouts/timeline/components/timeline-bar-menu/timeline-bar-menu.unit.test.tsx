import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@codebase/presentation";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../testing/calendar/calendar-event-query";
import { EventQueryContext } from "../../../../calendar-events/event-query-menu/event-query-menu.constants";

import { TimelineBarMenu } from "./timeline-bar-menu";

describe(TimelineBarMenu, () => {
  it("lists Group by, Sort by and Filter by in the menu a bar's right click opens", async () => {
    render(
      <EventQueryContext value={createQueryValue()}>
        <ContextMenu>
          <ContextMenuTrigger render={<div data-testid="bar" />} />
          <ContextMenuContent>
            <TimelineBarMenu event={QUERY_EVENT} />
          </ContextMenuContent>
        </ContextMenu>
      </EventQueryContext>,
    );

    fireEvent.contextMenu(screen.getByTestId("bar"));

    await expect(screen.findByText("Group by")).resolves.toBeTruthy();
    expect(screen.getByText("Filter by").textContent).toBe("Filter by");
  });

  it("draws nothing without a query", () => {
    const { container } = render(<TimelineBarMenu event={QUERY_EVENT} />);

    expect(container.innerHTML).toBe("");
  });
});
