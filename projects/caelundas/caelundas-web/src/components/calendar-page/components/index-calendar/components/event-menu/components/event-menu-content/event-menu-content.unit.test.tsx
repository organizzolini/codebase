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

  it("filters by event-tag descendants in one query update", async () => {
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
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Filter by tags beneath Simple",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Filter by descendants",
      }),
    );

    expect(query.onFilterChange).toHaveBeenCalledTimes(1);
    expect(query.onFilterChange).toHaveBeenCalledWith({
      ...query.filter,
      rules: [
        {
          id: "menu-tag:root-aspect",
          operator: "is_any_of",
          path: ["tag:root-aspect"],
          type: "rule",
          value: ["tag-major", "tag-conjunct"],
        },
      ],
    });
  });

  it("adds event-tag descendants to grouping without losing other groups", async () => {
    const query = createQueryValue();

    render(
      <ContextMenu open>
        <EventMenuContent
          event={QUERY_EVENT}
          query={query}
        />
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Group by" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Group by tags beneath Simple",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Group by descendants",
      }),
    );

    expect(query.onGroupingChange).toHaveBeenCalledTimes(1);
    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "tag:root-body", tags: ["tag-sun", "tag-mars"] },
      {
        field: "tag:root-aspect",
        tags: ["tag-simple", "tag-major", "tag-conjunct"],
      },
    ]);
  });

  it("adds sortable descendants while preserving existing sort directions", async () => {
    const query = createQueryValue({
      sort: [
        { sortDirection: "DESC", sortKey: "END" },
        { sortDirection: "DESC", sortKey: "TAG", tag: "tag-major" },
      ],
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
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Sort by tags beneath Aspect",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Sort by descendants",
      }),
    );

    expect(query.onSortChange).toHaveBeenCalledTimes(1);
    expect(query.onSortChange).toHaveBeenCalledWith([
      { sortDirection: "DESC", sortKey: "END" },
      { sortDirection: "DESC", sortKey: "TAG", tag: "tag-major" },
      { sortDirection: "ASC", sortKey: "TAG", tag: "tag-simple" },
    ]);
  });

  it("removes grouped descendants without removing unrelated groups", async () => {
    const query = createQueryValue({
      grouping: [
        { field: "tag:root-body", tags: ["tag-sun"] },
        { field: "tag:root-aspect", tags: ["tag-major", "tag-conjunct"] },
      ],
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
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Group by tags beneath Simple",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Group by descendants",
      }),
    );

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      { field: "tag:root-body", tags: ["tag-sun"] },
    ]);
  });

  it("removes sorted descendants without changing unrelated sorts", async () => {
    const query = createQueryValue({
      sort: [
        { sortDirection: "DESC", sortKey: "END" },
        { sortDirection: "ASC", sortKey: "TAG", tag: "tag-simple" },
        { sortDirection: "DESC", sortKey: "TAG", tag: "tag-major" },
      ],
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
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Sort by tags beneath Aspect",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Sort by descendants",
      }),
    );

    expect(query.onSortChange).toHaveBeenCalledWith([
      { sortDirection: "DESC", sortKey: "END" },
    ]);
  });

  it("removes filtered descendants without removing unrelated values", async () => {
    const query = createQueryValue({
      filter: {
        combinator: "and",
        id: "filters",
        rules: [
          {
            id: "aspect",
            operator: "is_any_of",
            path: ["tag:root-aspect"],
            type: "rule",
            value: ["tag-simple", "tag-major", "tag-conjunct"],
          },
        ],
        type: "group",
      },
    });

    render(
      <ContextMenu open>
        <EventMenuContent
          event={QUERY_EVENT}
          query={query}
        />
      </ContextMenu>,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Filter by" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Filter by tags beneath Simple",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Filter by descendants",
      }),
    );

    expect(query.onFilterChange).toHaveBeenCalledWith({
      ...query.filter,
      rules: [
        {
          id: "aspect",
          operator: "is_any_of",
          path: ["tag:root-aspect"],
          type: "rule",
          value: ["tag-simple"],
        },
      ],
    });
  });

  it("flips an existing sort when its tag is picked", async () => {
    const query = createQueryValue({
      sort: [{ sortDirection: "ASC", sortKey: "TAG", tag: "tag-major" }],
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
    fireEvent.click(await screen.findByRole("checkbox", { name: "Major" }));

    expect(query.onSortChange).toHaveBeenCalledWith([
      { sortDirection: "DESC", sortKey: "TAG", tag: "tag-major" },
    ]);
  });

  it("filters by one event tag without adding its descendants", async () => {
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
    fireEvent.click(await screen.findByRole("checkbox", { name: "Simple" }));

    expect(query.onFilterChange).toHaveBeenCalledWith({
      ...query.filter,
      rules: [
        {
          id: "menu-tag:root-aspect",
          operator: "is_any_of",
          path: ["tag:root-aspect"],
          type: "rule",
          value: ["tag-simple"],
        },
      ],
    });
  });

  it("counts grouped tags outside the event in a branch", async () => {
    const query = createQueryValue({
      grouping: [{ field: "tag:root-body", tags: ["tag-sun"] }],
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

  it("does not update the query when a branch has no sortable descendants", async () => {
    const query = createQueryValue();

    render(
      <ContextMenu open>
        <EventMenuContent
          event={QUERY_EVENT}
          query={query}
        />
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Sort by" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Sort by tags beneath Body" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Sort by descendants",
      }),
    );

    expect(query.onSortChange).not.toHaveBeenCalled();
  });
});
