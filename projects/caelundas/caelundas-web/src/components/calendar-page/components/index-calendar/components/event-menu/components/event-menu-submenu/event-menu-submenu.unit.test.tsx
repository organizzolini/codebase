import { act, fireEvent, render, screen } from "@testing-library/react";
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
          attributes: [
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
        items={{ attributes: [], timings: [] }}
        label="Group by"
      />,
    );

    expect(screen.queryByTestId("event-menu-submenu")).toBeNull();
  });

  it("shows an ineligible attribute without a checkbox or action", async () => {
    const onSelect = vi.fn<() => void>();

    render(
      <ContextMenu open>
        <ContextMenuContent>
          <EventMenuSubmenu
            icon={null}
            items={{
              attributes: [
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
              attributes: [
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
              attributes: [],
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

  it.each(["Enter", "ArrowRight"])(
    "focuses attribute search over the timings as %s opens the submenu",
    async (key) => {
      render(
        <EventMenuSubmenu
          icon={null}
          items={{
            attributes: [toAttribute("sign", 0)],
            timings: [toAttribute("start", 0)],
          }}
          label="Filter by"
        />,
        { wrapper: OpenMenu },
      );

      const trigger = screen.getByRole("menuitem", { name: "Filter by" });
      trigger.focus();
      fireEvent.keyDown(trigger, { key });

      const search = await screen.findByPlaceholderText("Search attributes...");
      await settleMenu();

      expect(document.activeElement).toBe(search);
    },
  );

  it("focuses attribute search as the submenu opens", async () => {
    await openAttributes([toAttribute("sign", 0)]);
    await settleMenu();

    expect(document.activeElement).toBe(
      screen.getByPlaceholderText("Search attributes..."),
    );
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
              items={{ attributes: [toAttribute("sign", 0)], timings: [] }}
              label="Filter by"
            />
          </ContextMenuContent>
        </ContextMenu>
      </div>,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Filter by" }));
    const search = await screen.findByPlaceholderText("Search attributes...");

    // A letter or a space would pick a menu item.
    fireEvent.keyDown(search, { key: "e" });
    fireEvent.keyDown(search, { key: " " });

    expect(reached).not.toHaveBeenCalled();
  });

  it("picks an attribute by its row, and a parent by its own box alone", async () => {
    expect.hasAssertions();

    const attributes = [toAttribute("zodiac", 0), toAttribute("cancer", 1)];

    await openAttributes(attributes);
    fireEvent.click(screen.getByText("cancer"));

    expect(attributes[1]?.onSelect).toHaveBeenCalledExactlyOnceWith();

    fireEvent.click(screen.getByTestId("query-option-box"));

    expect(attributes[0]?.onSelect).toHaveBeenCalledExactlyOnceWith();
    expect(attributes[1]?.onSelect).toHaveBeenCalledExactlyOnceWith();
  });

  it("gives no field an ellipsis menu", async () => {
    await openAttributes([toAttribute("zodiac", 0), toAttribute("cancer", 1)]);

    expect(screen.queryByRole("button", { name: "zodiac options" })).toBeNull();
  });

  it("finds an attribute by its path, and Enter picks it", async () => {
    expect.hasAssertions();

    const attributes = [
      toAttribute("zodiac", 0),
      { ...toAttribute("cancer", 1), keywords: ["zodiac/cancer"] },
      toAttribute("leo", 1),
    ];

    await openAttributes(attributes);

    const search = screen.getByPlaceholderText("Search attributes...");

    fireEvent.change(search, { target: { value: "zodiac/can" } });

    expect(screen.queryByText("leo")).toBeNull();

    fireEvent.keyDown(search, { key: "Enter" });

    expect(attributes[1]?.onSelect).toHaveBeenCalledExactlyOnceWith();
  });
});

/** Opens a Filter by submenu of some attributes. */
async function openAttributes(attributes: EventQueryItem[]): Promise<void> {
  render(
    <EventMenuSubmenu
      icon={null}
      items={{ attributes, timings: [] }}
      label="Filter by"
    />,
    { wrapper: OpenMenu },
  );

  fireEvent.click(screen.getByRole("menuitem", { name: "Filter by" }));
  await screen.findByRole("tree");
}

/** Outlasts the frames in which a menu moves the focus as it opens. */
async function settleMenu(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
  });
}

/** An attribute row at a depth, watched for its pick. */
function toAttribute(id: string, depth: number): EventQueryItem {
  return {
    checked: false,
    depth,
    id,
    label: id,
    onSelect: vi.fn<() => void>(),
  };
}
