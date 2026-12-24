import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ContextMenu, ContextMenuContent } from "@codebase/presentation";

import { EventMenuSubmenu } from "./event-menu-submenu";

import type { EventQueryItem } from "../../event-menu.types";
import type { ReactNode } from "react";

function OpenMenu({ children }: Readonly<{ children?: ReactNode }>): ReactNode {
  return (
    <ContextMenu open>
      <ContextMenuContent>{children}</ContextMenuContent>
    </ContextMenu>
  );
}

describe(EventMenuSubmenu, () => {
  it("applies its class name", () => {
    render(
      <EventMenuSubmenu
        className="event-menu-submenu"
        icon={null}
        items={{
          tags: [
            {
              checked: false,
              id: "sign",
              label: "Sign",
              onSelect: vi.fn<() => void>(),
            },
          ],
          timings: [],
        }}
        label="Group by"
      />,
      { wrapper: OpenMenu },
    );

    expect(screen.getByTestId("event-menu-submenu").className).toBe(
      "event-menu-submenu",
    );
  });

  it("renders nothing when the event has nothing to offer", () => {
    render(
      <EventMenuSubmenu
        icon={null}
        items={{ tags: [], timings: [] }}
        label="Group by"
      />,
    );

    expect(screen.queryByTestId("event-menu-submenu")).toBeNull();
  });

  it("shows an ineligible tag without a checkbox or action", async () => {
    const onSelect = vi.fn<() => void>();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <EventMenuSubmenu
            icon={null}
            items={{
              tags: [
                {
                  checked: false,
                  disabled: true,
                  id: "sign",
                  label: "Sign",
                  onSelect,
                },
              ],
              timings: [],
            }}
            label="Filter by"
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Filter by" }));

    const row = await screen.findByText("Sign");

    expect(screen.queryByRole("checkbox", { name: "Sign" })).toBeNull();

    fireEvent.click(row);

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("shows a branch count even when the event has no visible children", async () => {
    expect.hasAssertions();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <EventMenuSubmenu
            icon={null}
            items={{
              tags: [
                {
                  checked: false,
                  count: { picked: 1, total: 3 },
                  id: "sign",
                  label: "Sign",
                  onSelect: vi.fn<() => void>(),
                },
              ],
              timings: [],
            }}
            label="Group by"
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Group by" }));

    await expect(screen.findByText("1/3")).resolves.toBeDefined();
  });

  it("shows a timing choice's detail and direction", async () => {
    expect.hasAssertions();

    const onSelect = vi.fn<() => void>();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <EventMenuSubmenu
            icon={null}
            items={{
              tags: [],
              timings: [
                {
                  checked: true,
                  detail: "Wednesday",
                  direction: "DESCENDING",
                  id: "day",
                  label: "Day",
                  onSelect,
                },
              ],
            }}
            label="Sort by"
          />
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Sort by" }));
    const choice = await screen.findByRole("menuitemcheckbox", {
      name: /Day/u,
    });

    expect(screen.getByText(/Wednesday/u).textContent).toContain("↓");

    fireEvent.click(choice);

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(
      false,
      expect.objectContaining({ reason: "item-press" }),
    );
  });

  it("focuses tag search as the submenu opens", async () => {
    expect.hasAssertions();

    await openTags([toTag("sign", 0)]);

    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByPlaceholderText("Search tags..."),
      );
    });
  });

  it("keeps the keys typed in the search box from the menu", async () => {
    expect.hasAssertions();

    const reached = vi.fn<(key: string) => void>();

    render(
      <div
        onKeyDown={(event) => {
          reached(event.key);
        }}
        role="presentation"
      >
        <ContextMenu open>
          <ContextMenuContent>
            <EventMenuSubmenu
              icon={null}
              items={{ tags: [toTag("sign", 0)], timings: [] }}
              label="Filter by"
            />
          </ContextMenuContent>
        </ContextMenu>
      </div>,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Filter by" }));
    const search = await screen.findByPlaceholderText("Search tags...");

    // A letter or a space would pick a menu item.
    fireEvent.keyDown(search, { key: "e" });
    fireEvent.keyDown(search, { key: " " });

    expect(reached).not.toHaveBeenCalled();
  });

  it("picks a tag by its row, and a parent by its own box alone", async () => {
    expect.hasAssertions();

    const tags = [toTag("zodiac", 0), toTag("cancer", 1)];

    await openTags(tags);
    fireEvent.click(screen.getByText("cancer"));

    expect(tags[1]?.onSelect).toHaveBeenCalledExactlyOnceWith();

    fireEvent.click(screen.getByTestId("query-option-box"));

    expect(tags[0]?.onSelect).toHaveBeenCalledExactlyOnceWith();
    expect(tags[1]?.onSelect).toHaveBeenCalledExactlyOnceWith();
  });

  it("takes every tag beneath a branch from its ellipsis menu", async () => {
    expect.hasAssertions();

    const onTagsChange = vi.fn<() => void>();

    await openTags(
      [toTag("zodiac", 0), toTag("cancer", 1), toTag("leo", 1)],
      onTagsChange,
    );
    fireEvent.click(screen.getByRole("button", { name: "zodiac options" }));
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", {
        name: "Filter by descendants",
      }),
    );

    expect(onTagsChange).toHaveBeenCalledExactlyOnceWith([
      { checked: true, id: "cancer" },
      { checked: true, id: "leo" },
    ]);
  });

  it("finds a tag by its path, and Enter picks it", async () => {
    expect.hasAssertions();

    const tags = [
      toTag("zodiac", 0),
      { ...toTag("cancer", 1), keywords: ["zodiac/cancer"] },
      toTag("leo", 1),
    ];

    await openTags(tags);

    const search = screen.getByPlaceholderText("Search tags...");

    fireEvent.change(search, { target: { value: "zodiac/can" } });

    expect(screen.queryByText("leo")).toBeNull();

    fireEvent.keyDown(search, { key: "Enter" });

    expect(tags[1]?.onSelect).toHaveBeenCalledExactlyOnceWith();
  });
});

/** Opens a Filter by submenu of some tags. */
async function openTags(
  tags: EventQueryItem[],
  onTagsChange?: () => void,
): Promise<void> {
  render(
    <EventMenuSubmenu
      icon={null}
      items={{
        ...(onTagsChange === undefined ? {} : { onTagsChange }),
        tags,
        timings: [],
      }}
      label="Filter by"
    />,
    { wrapper: OpenMenu },
  );

  fireEvent.click(screen.getByRole("menuitem", { name: "Filter by" }));
  await screen.findByRole("tree");
}

/** A tag row at a depth, watched for its pick. */
function toTag(id: string, depth: number): EventQueryItem {
  return {
    checked: false,
    depth,
    id,
    label: id,
    onSelect: vi.fn<() => void>(),
  };
}
