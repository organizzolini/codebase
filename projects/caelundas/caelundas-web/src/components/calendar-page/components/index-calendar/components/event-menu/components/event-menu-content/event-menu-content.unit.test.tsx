import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContextMenu } from "@codebase/presentation";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";

import { EventMenuContent } from "./event-menu-content";

import type { ReactNode } from "react";

function OpenMenu({ children }: Readonly<{ children?: ReactNode }>): ReactNode {
  return <ContextMenu open>{children}</ContextMenu>;
}

describe(EventMenuContent, () => {
  it("applies its class name", () => {
    render(
      <EventMenuContent
        className="event-menu-content"
        event={QUERY_EVENT}
        query={createQueryValue()}
      />,
      { wrapper: OpenMenu },
    );

    expect(screen.getByTestId("event-menu-content").className).toBe(
      "event-menu-content",
    );
  });

  it("lists the three submenus of an event", () => {
    render(
      <ContextMenu open>
        <EventMenuContent
          event={QUERY_EVENT}
          query={createQueryValue()}
        />
      </ContextMenu>,
    );

    expect(
      screen
        .getAllByTestId("event-menu-submenu")
        .map((node) => node.textContent),
    ).toStrictEqual(["Group by", "Sort by", "Filter by"]);
  });

  it("flips an existing sort when its field is picked", async () => {
    const query = createQueryValue({
      sort: [{ sortDirection: "ASC", sortKey: "TAG", tag: "tag:body" }],
    });

    render(
      <ContextMenu open>
        <EventMenuContent
          event={QUERY_EVENT}
          query={query}
        />
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Sort by" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Body" }));

    expect(query.onSortChange).toHaveBeenCalledWith([
      { sortDirection: "DESC", sortKey: "TAG", tag: "tag:body" },
    ]);
  });

  it("filters by one value of a field in one query update", async () => {
    const query = createQueryValue();

    render(
      <ContextMenu open>
        <EventMenuContent
          event={QUERY_EVENT}
          query={query}
        />
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Filter by" }));
    fireEvent.click(await screen.findByText("Mars"));

    expect(query.onFilterChange).toHaveBeenCalledTimes(1);
    expect(query.onFilterChange).toHaveBeenCalledWith({
      ...query.filter,
      rules: [
        {
          id: "menu-tag:body",
          operator: "is_any_of",
          path: ["tag:body"],
          type: "rule",
          value: ["body_mars"],
        },
      ],
    });
  });

  it("counts grouped values outside the event on the field's row", async () => {
    const query = createQueryValue({
      grouping: [{ field: "tag:body", tags: ["body_sun"] }],
      isDefaultGrouping: false,
    });

    render(
      <ContextMenu open>
        <EventMenuContent
          event={QUERY_EVENT}
          query={query}
        />
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Group by" }));

    await expect(screen.findByText("1/2")).resolves.toBeDefined();
  });
});
