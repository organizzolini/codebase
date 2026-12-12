import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../testing/calendar/calendar-event-query";

import { EventQueryMenu } from "./event-query-menu";
import { EventQueryContext } from "./event-query-menu.constants";

describe(EventQueryMenu, () => {
  it("applies its class name", () => {
    render(
      <EventQueryMenu
        className="event-query-menu"
        event={QUERY_EVENT}
      />,
    );

    expect(screen.getByTestId("event-query-menu").className).toBe(
      "event-query-menu",
    );
  });

  it("only holds its children, drawing no box, when no query is provided", () => {
    render(
      <EventQueryMenu event={QUERY_EVENT}>
        <button type="button">Mars Conjunct Venus</button>
      </EventQueryMenu>,
    );

    fireEvent.contextMenu(screen.getByRole("button"));

    expect(screen.getByTestId("event-query-menu").className).toBe("contents");
    expect(screen.queryByTestId("event-query-content")).toBeNull();
  });

  it("opens Group by, Sort by and Filter by on a right click", async () => {
    render(
      <EventQueryContext value={createQueryValue()}>
        <EventQueryMenu event={QUERY_EVENT}>
          <button type="button">Mars Conjunct Venus</button>
        </EventQueryMenu>
      </EventQueryContext>,
    );

    fireEvent.contextMenu(screen.getByRole("button"));

    await expect(screen.findByText("Group by")).resolves.toBeTruthy();
    expect(screen.getByText("Sort by").textContent).toBe("Sort by");
    expect(screen.getByText("Filter by").textContent).toBe("Filter by");
  });

  it("opens one menu from a box around another event menu", async () => {
    render(
      <EventQueryContext value={createQueryValue()}>
        <EventQueryMenu event={QUERY_EVENT}>
          <div data-testid="box">
            <EventQueryMenu event={QUERY_EVENT}>
              <button type="button">Mars Conjunct Venus</button>
            </EventQueryMenu>
          </div>
        </EventQueryMenu>
      </EventQueryContext>,
    );

    fireEvent.contextMenu(screen.getByRole("button"));

    await expect(screen.findAllByText("Group by")).resolves.toHaveLength(1);
    expect(screen.getAllByTestId("event-query-trigger")).toHaveLength(1);
  });

  it("opens the menu from a right click on the box away from its pill", async () => {
    render(
      <EventQueryContext value={createQueryValue()}>
        <EventQueryMenu event={QUERY_EVENT}>
          <div data-testid="box" />
        </EventQueryMenu>
      </EventQueryContext>,
    );

    fireEvent.contextMenu(screen.getByTestId("box"));

    await expect(screen.findByText("Sort by")).resolves.toBeTruthy();
  });
});
