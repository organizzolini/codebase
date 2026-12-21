import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../testing/calendar/calendar-event-query";

import { EventMenu } from "./event-menu";
import { EventQueryContext } from "./event-menu.constants";

describe(EventMenu, () => {
  it("applies its class name", () => {
    render(
      <EventMenu
        className="event-menu"
        event={QUERY_EVENT}
      />,
    );

    expect(screen.getByTestId("event-menu").className).toBe("event-menu");
  });

  it("only holds its children, drawing no box, when no query is provided", () => {
    render(
      <EventMenu event={QUERY_EVENT}>
        <button type="button">Mars Conjunct Venus</button>
      </EventMenu>,
    );

    fireEvent.contextMenu(screen.getByRole("button"));

    expect(screen.getByTestId("event-menu").className).toBe("contents");
    expect(screen.queryByTestId("event-menu-content")).toBeNull();
  });

  it("opens Group by, Sort by and Filter by on a right click", async () => {
    render(
      <EventQueryContext value={createQueryValue()}>
        <EventMenu event={QUERY_EVENT}>
          <button type="button">Mars Conjunct Venus</button>
        </EventMenu>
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
        <EventMenu event={QUERY_EVENT}>
          <div data-testid="box">
            <EventMenu event={QUERY_EVENT}>
              <button type="button">Mars Conjunct Venus</button>
            </EventMenu>
          </div>
        </EventMenu>
      </EventQueryContext>,
    );

    fireEvent.contextMenu(screen.getByRole("button"));

    await expect(screen.findAllByText("Group by")).resolves.toHaveLength(1);
    expect(screen.getAllByTestId("event-query-trigger")).toHaveLength(1);
  });

  it("opens the menu from a right click on the box away from its pill", async () => {
    render(
      <EventQueryContext value={createQueryValue()}>
        <EventMenu event={QUERY_EVENT}>
          <div data-testid="box" />
        </EventMenu>
      </EventQueryContext>,
    );

    fireEvent.contextMenu(screen.getByTestId("box"));

    await expect(screen.findByText("Sort by")).resolves.toBeTruthy();
  });
});
