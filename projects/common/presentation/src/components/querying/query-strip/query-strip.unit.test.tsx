import {
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { Layers } from "lucide-react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../query-bar/components/attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../query-bar/components/attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { QueryStrip } from "./query-strip";

import type { QueryState } from "../query-link/components/query-language/query-language.types";
import type { QueryFacetModel, QueryStripModel } from "./query-strip.types";
import type { ReactNode } from "react";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

// 🔐 Private Functions

/** What a facet's actions change: a grouping by it, with others. */
function actionsOf(
  facets: readonly string[],
  at: number,
  onChange: (query: QueryState) => void = () => {},
): NonNullable<QueryFacetModel["actions"]> {
  return {
    at,
    index: indexAttributes(SAMPLE_ATTRIBUTES),
    onChange,
    query: { display: [], grouping: { facets }, layout: "table" },
    strip: "group",
  };
}

/** A menu of one row, which a test can open. */
function menuOf(label: string): QueryStripModel["menu"] {
  return {
    items: [{ label, value: label }],
    multiple: false,
    onValueChange: () => {},
    value: [],
  };
}

/** Opens a facet's actions, from its name. */
async function openActions(facet: string): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name: facet }));

  return screen.findByRole("menu");
}

/** A strip whose facets can each be removed, at once or a tick later. */
function Removable(
  properties: Readonly<{ isLater: boolean; names: readonly string[] }>,
): ReactNode {
  const [names, setNames] = useState(properties.names);

  return (
    <QueryStrip
      model={{
        facets: names.map((name, at) => ({
          actions: actionsOf(names, at, ({ grouping }) => {
            const rest = grouping?.facets ?? [];

            if (properties.isLater) setTimeout(setNames, 20, rest);
            else setNames(rest);
          }),
          key: name,
          label: name,
        })),
        icon: Layers,
        menu: menuOf("Added"),
        title: "Group",
      }}
    />
  );
}

/** Renders a strip over the facets given. */
function renderStrip(facets: readonly QueryFacetModel[]): void {
  render(
    <QueryStrip
      model={{ facets, icon: Layers, menu: menuOf("Added"), title: "Group" }}
    />,
  );
}

describe(QueryStrip, () => {
  describe.each([
    ["at once", false],
    ["a tick later", true],
  ])("removing a facet %s", (_when, isLater) => {
    it.each([
      ["the next facet", ["color", "shape", "finish"], "shape", "finish"],
      [
        "the previous facet after the last",
        ["color", "shape", "finish"],
        "finish",
        "shape",
      ],
      ["the opener after the only one", ["color"], "color", "Group"],
    ])("moves focus to %s", async (_where, names, removed, focused) => {
      render(
        <Removable
          isLater={isLater}
          names={names}
        />,
      );
      await openActions(removed);
      fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

      await waitFor(() => {
        expect(screen.queryByRole("button", { name: removed })).toBeNull();
      });
      await waitFor(() => {
        expect(document.activeElement).toBe(
          screen.getByRole("button", { name: focused }),
        );
      });
    });
  });

  it("joins the opener only when something follows it", () => {
    renderStrip([]);
    const strip = screen.getByRole("group", { name: "Group" });

    expect(strip.querySelector("[data-attached]")).toBeNull();
  });

  it("marks the opener as joined to its facets", () => {
    renderStrip([{ key: "a", label: "Parity" }]);
    const strip = screen.getByRole("group", { name: "Group" });

    expect(strip.querySelector("[data-attached]")).not.toBeNull();
  });

  it("opens a segment's panel in place of a menu, which closes itself", async () => {
    renderStrip([
      {
        key: "a",
        label: "Parity",
        menu: menuOf("Row"),
        panel: (close) => (
          <button
            onClick={close}
            type="button"
          >
            Done
          </button>
        ),
      },
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Parity" }));
    const done = await screen.findByRole("button", { name: "Done" });

    expect(screen.queryByRole("tree")).toBeNull();

    fireEvent.click(done);

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    });
  });

  it("keeps one menu open at a time", async () => {
    renderStrip([
      { key: "a", label: "Parity", menu: menuOf("Row") },
      { actions: actionsOf(["color"], 0), key: "b", label: "Primes" },
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    await screen.findByRole("treeitem", { name: "Added" });

    fireEvent.click(screen.getByRole("button", { name: "Parity" }));
    await screen.findByRole("treeitem", { name: "Row" });

    await waitFor(() => {
      expect(screen.queryByRole("treeitem", { name: "Added" })).toBeNull();
    });

    await openActions("Primes");

    await waitFor(() => {
      expect(screen.queryByRole("treeitem", { name: "Row" })).toBeNull();
    });
  });

  it("says the opener's hint in its tooltip", () => {
    render(
      <QueryStrip
        model={{
          facets: [],
          hint: "Group the rows",
          icon: Layers,
          title: "Group",
        }}
      />,
    );

    expect(screen.getByRole("button", { name: "Group" }).title).toBe(
      "Group the rows",
    );
  });

  it("draws a segment's icon alone, which a press answers without opening", () => {
    const onPress = vi.fn<() => void>();

    renderStrip([
      {
        key: "a",
        label: "Parity",
        segments: [
          {
            icon: <svg data-testid="clear-icon" />,
            iconOnly: true,
            key: "clear",
            label: "Clear",
            onPress,
          },
        ],
      },
    ]);
    const clear = screen.getByRole("button", { name: "Clear" });

    fireEvent.click(clear);

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(clear.textContent).toBe("");
    expect(clear.getAttribute("aria-haspopup")).toBeNull();
    expect(clear.getAttribute("aria-disabled")).toBeNull();
    expect(screen.getByTestId("clear-icon")).toBeDefined();
  });

  it("disables an icon-only button with nothing to do", () => {
    renderStrip([{ iconOnly: true, key: "a", label: "Back" }]);

    expect(
      screen
        .getByRole("button", { name: "Back" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
  });

  it.each([
    { closeOnPick: true, isClosed: true, multiple: true },
    { closeOnPick: false, isClosed: false, multiple: false },
  ])(
    "closes a facet's menu on a pick as the facet says: $closeOnPick",
    async ({ closeOnPick, isClosed, multiple }) => {
      renderStrip([
        {
          closeOnPick,
          key: "a",
          label: "Parity",
          menu: {
            items: [{ label: "Row", value: "Row" }],
            multiple,
            onValueChange: () => {},
            value: [],
          },
        },
      ]);
      fireEvent.click(screen.getByRole("button", { name: "Parity" }));
      fireEvent.click(await screen.findByRole("treeitem", { name: "Row" }));

      await waitFor(() => {
        expect(screen.queryByRole("treeitem", { name: "Row" }) === null).toBe(
          isClosed,
        );
      });
    },
  );

  it("draws a locked facet as one button that opens nothing", () => {
    renderStrip([
      {
        key: "a",
        label: "Parity",
        lockedReason: "Set by the layout",
        menu: menuOf("Row"),
        segments: [{ key: "b", label: "Value" }],
      },
    ]);
    const locked = screen.getByRole("button", { name: "Parity" });

    fireEvent.click(locked);

    expect(locked.getAttribute("aria-disabled")).toBe("true");
    expect(locked.getAttribute("aria-describedby")).not.toBeNull();
    expect(screen.queryByRole("tree")).toBeNull();
    expect(screen.queryByRole("button", { name: "Value" })).toBeNull();
  });

  it("moves focus to the facet's first button when the focused one goes", () => {
    const toStrip = (isFocused: boolean): ReactNode => (
      <QueryStrip
        model={{
          facets: [
            {
              key: "a",
              label: "Parity",
              segments: isFocused ? [{ key: "clear", label: "Clear" }] : [],
            },
          ],
          icon: Layers,
          title: "Group",
        }}
      />
    );
    const { rerender } = render(toStrip(true));

    screen.getByRole("button", { name: "Clear" }).focus();
    rerender(toStrip(true));

    expect(document.activeElement?.textContent).toBe("Clear");

    rerender(toStrip(false));

    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Parity" }),
    );
  });
});
