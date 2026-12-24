import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContextMenu } from "@codebase/presentation";

import {
  createQueryValue,
  QUERY_EVENT,
} from "../../../../../../../../../testing/calendar/calendar-event-query";
import { filterRule } from "../../../../../../../../../testing/event-filters";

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
        name: "Simple options",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Filter by descendants",
      }),
    );

    expect(query.onFilterChange).toHaveBeenCalledTimes(1);
    expect(query.onFilterChange).toHaveBeenCalledWith([
      filterRule("aspect", "IS_ANY_OF", [
        "aspect_simple_major",
        "aspect_harmonic_harmonic-1_conjunct",
      ]),
    ]);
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
        name: "Simple options",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Group by descendants",
      }),
    );

    expect(query.onGroupingChange).toHaveBeenCalledTimes(1);
    expect(query.onGroupingChange).toHaveBeenCalledWith([
      ["body_luminary_sun", "body_planet_mars"],
      [
        "aspect_simple",
        "aspect_simple_major",
        "aspect_harmonic_harmonic-1_conjunct",
      ],
    ]);
  });

  it("adds sortable descendants while preserving existing sort directions", async () => {
    const query = createQueryValue({
      sort: [
        { field: "end", order: "DESCENDING" },
        { field: "aspect_simple_major", order: "DESCENDING" },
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
        name: "Aspect options",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Sort by descendants",
      }),
    );

    expect(query.onSortChange).toHaveBeenCalledTimes(1);
    expect(query.onSortChange).toHaveBeenCalledWith([
      { field: "end", order: "DESCENDING" },
      { field: "aspect_simple_major", order: "DESCENDING" },
      { field: "aspect_simple", order: "ASCENDING" },
    ]);
  });

  it("removes grouped descendants without removing unrelated groups", async () => {
    const query = createQueryValue({
      grouping: [
        ["body_luminary_sun"],
        ["aspect_simple_major", "aspect_harmonic_harmonic-1_conjunct"],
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
        name: "Simple options",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Group by descendants",
      }),
    );

    expect(query.onGroupingChange).toHaveBeenCalledWith([
      ["body_luminary_sun"],
    ]);
  });

  it("removes sorted descendants without changing unrelated sorts", async () => {
    const query = createQueryValue({
      sort: [
        { field: "end", order: "DESCENDING" },
        { field: "aspect_simple", order: "ASCENDING" },
        { field: "aspect_simple_major", order: "DESCENDING" },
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
        name: "Aspect options",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Sort by descendants",
      }),
    );

    expect(query.onSortChange).toHaveBeenCalledWith([
      { field: "end", order: "DESCENDING" },
    ]);
  });

  it("removes filtered descendants without removing unrelated values", async () => {
    const query = createQueryValue({
      filter: [
        filterRule("aspect", "IS_ANY_OF", [
          "aspect_simple",
          "aspect_simple_major",
          "aspect_harmonic_harmonic-1_conjunct",
        ]),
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
    fireEvent.click(screen.getByRole("menuitem", { name: "Filter by" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Simple options",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Filter by descendants",
      }),
    );

    expect(query.onFilterChange).toHaveBeenCalledWith([
      filterRule("aspect", "IS_ANY_OF", ["aspect_simple"]),
    ]);
  });

  it("flips an existing sort when its tag is picked", async () => {
    const query = createQueryValue({
      sort: [{ field: "aspect_simple_major", order: "ASCENDING" }],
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
    const major = await screen.findByRole("treeitem", { name: "Major" });
    fireEvent.click(
      within(major).queryAllByTestId("query-option-box")[0] ?? major,
    );

    expect(query.onSortChange).toHaveBeenCalledWith([
      { field: "aspect_simple_major", order: "DESCENDING" },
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
    const row = await screen.findByRole("treeitem", { name: "Simple" });

    // A branch row opens on a press; its own box takes the tag.
    fireEvent.click(within(row).getAllByTestId("query-option-box")[0] ?? row);

    expect(query.onFilterChange).toHaveBeenCalledWith([
      filterRule("aspect", "IS_ANY_OF", ["aspect_simple"]),
    ]);
  });

  it("counts grouped tags outside the event in a branch", async () => {
    const query = createQueryValue({
      grouping: [["body_luminary_sun"]],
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
      await screen.findByRole("button", { name: "Body options" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Sort by descendants",
      }),
    );

    expect(query.onSortChange).not.toHaveBeenCalled();
  });
});
