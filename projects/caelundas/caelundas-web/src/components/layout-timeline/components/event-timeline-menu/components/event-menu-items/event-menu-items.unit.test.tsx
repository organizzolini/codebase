import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ContextMenu, ContextMenuContent } from "@codebase/presentation";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../testing/calendar/calendar-event-query";

import { EventMenuItems } from "./event-menu-items";

describe(EventMenuItems, () => {
  it("lists the three submenus of an event", () => {
    render(
      <ContextMenu open>
        <ContextMenuContent>
          <EventMenuItems
            event={QUERY_EVENT}
            query={createQueryValue()}
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    expect(
      screen
        .getAllByTestId("event-menu-submenu")
        .map((node) => node.textContent),
    ).toStrictEqual(["Group by", "Sort by", "Filter by"]);
  });

  it("applies the className it is given", () => {
    render(
      <ContextMenu open>
        <ContextMenuContent>
          <EventMenuItems
            className="event-menu-items"
            event={QUERY_EVENT}
            query={createQueryValue()}
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    expect(screen.getByTestId("event-menu-items").className).toBe(
      "event-menu-items",
    );
  });

  it("keeps a click inside its choices from reaching the page", () => {
    const onDocumentClick = vi.fn<() => void>();

    document.addEventListener("click", onDocumentClick);
    render(
      <ContextMenu open>
        <ContextMenuContent>
          <EventMenuItems
            event={QUERY_EVENT}
            query={createQueryValue()}
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByTestId("event-menu-items"));
    document.removeEventListener("click", onDocumentClick);

    expect(onDocumentClick).not.toHaveBeenCalled();
  });
});
