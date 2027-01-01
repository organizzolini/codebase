import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";
import { AttributeMenu } from "../../../attribute-menu/attribute-menu";
import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useFacetEdits } from "../../hooks/use-facet-edits/use-facet-edits";

import { RowActions } from "./row-actions";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { ReactNode } from "react";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;
const { tidyFilters } = renderHook(() => useFacetEdits()).result.current;

const INDEX = indexAttributes(SAMPLE_ATTRIBUTES);
const EMPTY: QueryState = { display: [], layout: "table" };
const RED = { field: "color", operator: "IS", values: ["red"] } as const;
const emitted: QueryState[] = [];

/** A menu whose picked rows have their facets' actions, and Or… as a caller does it. */
function Harness(
  properties: Readonly<{
    initial: QueryState;
    strip: "filter" | "group" | "sort";
  }>,
): ReactNode {
  const { strip } = properties;
  const [query, setQuery] = useState(properties.initial);
  const [or, setOr] = useState<{ either: string; field: string }>();
  const change = (next: QueryState): void => {
    emitted.push(next);
    setQuery(next);
  };

  return (
    <>
      <AttributeMenu
        key={or?.either}
        attributes={SAMPLE_ATTRIBUTES}
        either={or?.either}
        onChange={change}
        opensOn={or?.field ?? "look"}
        query={query}
        renderRowEnd={(attribute, tabIndex) => (
          <RowActions
            attribute={attribute}
            either={or?.either}
            index={INDEX}
            onChange={change}
            onOr={(either, field) => {
              setOr({ either, field });
            }}
            query={query}
            strip={strip}
            tabIndex={tabIndex}
          />
        )}
        renderValuePanel={renderSampleValuePanel}
        strip={strip}
      />
      <button
        onClick={() => {
          change(EMPTY);
        }}
        type="button"
      >
        Clear
      </button>
      <button
        onClick={() => {
          setOr(undefined);
          change(tidyFilters(query));
        }}
        type="button"
      >
        Close
      </button>
    </>
  );
}

const row = (slug: string): HTMLElement => {
  const found = document.querySelector<HTMLElement>(
    `[role="treeitem"][data-slug="${slug}"]`,
  );

  if (found === null) throw new Error(`No ${slug} row`);

  return found;
};

async function openActions(name: string): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name: `${name} options` }));

  return screen.findByRole("menu");
}

describe(RowActions, () => {
  beforeEach(() => {
    cleanup();
    emitted.length = 0;
  });

  it("applies its class name", () => {
    render(
      <RowActions
        attribute={{
          ...BARE_ATTRIBUTE,
          name: "look",
          slug: "look",
        }}
        className="row-actions"
        index={INDEX}
        onChange={vi.fn<(query: QueryState) => void>()}
        query={EMPTY}
        strip="group"
        tabIndex={0}
      />,
    );

    expect(screen.getByTestId("row-actions").className).toBe("row-actions");
  });

  it("draws the options button only on a picked row", () => {
    render(
      <Harness
        initial={{ ...EMPTY, filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );

    expect(screen.getByRole("button", { name: "color options" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "shape options" })).toBeNull();
  });

  it.each([
    [
      "filter",
      "weight",
      {
        filtering: {
          rules: [{ field: "weight-by-ten", operator: "IS", values: ["10"] }],
        },
      },
    ],
    ["group", "weight", { grouping: { facets: ["weight-by-ten"] } }],
    [
      "sort",
      "color",
      { sorting: { facets: [{ field: "color", order: "ASCENDING" }] } },
    ],
    ["group", "look", { grouping: { facets: ["look"] } }],
  ] as const)("finds a %s facet on the %s row", (strip, slug, query) => {
    render(
      <Harness
        initial={{ ...EMPTY, ...query }}
        strip={strip}
      />,
    );

    expect(screen.getAllByRole("button", { name: /options$/u })).toHaveLength(
      1,
    );
    expect(
      row(slug).contains(
        screen.getByRole("button", { name: `${slug} options` }),
      ),
    ).toBe(true);
  });

  it("is a tab stop only with its row, and never ticks or opens it", async () => {
    render(
      <Harness
        initial={{
          ...EMPTY,
          grouping: { facets: ["color", "shape"] },
        }}
        strip="group"
      />,
    );
    const button = screen.getByRole("button", { name: "shape options" });

    expect(button.tabIndex).toBe(-1);

    row("shape").focus();
    await waitFor(() => {
      expect(button.tabIndex).toBe(0);
    });

    button.focus();
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: " " });
    await openActions("shape");

    expect(emitted).toStrictEqual([]);
  });

  it("returns to its button when closed, and to its row when removed", async () => {
    render(
      <Harness
        initial={{ ...EMPTY, grouping: { facets: ["color", "shape"] } }}
        strip="group"
      />,
    );
    const menu = await openActions("color");

    fireEvent.keyDown(menu, { key: "Escape" });
    await waitFor(() => {
      expect(document.activeElement?.getAttribute("aria-label")).toBe(
        "color options",
      );
    });

    await openActions("color");
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

    expect(emitted.at(-1)?.grouping?.facets).toStrictEqual(["shape"]);
    await waitFor(() => {
      expect(document.activeElement).toBe(row("color"));
    });
  });

  it.each([
    [
      "typed and ticked",
      [
        { field: "weight", operator: "AT_LEAST", values: ["5"] },
        { field: "weight", operator: "IS", values: ["heavy"] },
      ],
      "weight",
    ],
    [
      "two range sets",
      [
        { field: "weight-by-ten", operator: "IS", values: ["10"] },
        { field: "weight-by-hundred", operator: "IS", values: ["0"] },
      ],
      "weight",
    ],
  ] as const)("draws no button on a row filtered %s", (_label, rules, slug) => {
    render(
      <Harness
        initial={{ ...EMPTY, filtering: { rules: [RED, ...rules] } }}
        strip="filter"
      />,
    );

    expect(screen.getByRole("button", { name: "color options" })).toBeDefined();
    expect(
      screen.queryByRole("button", { name: `${slug} options` }),
    ).toBeNull();
  });

  it("keeps no claim on the focus after a Remove that leaves a facet", async () => {
    render(
      <Harness
        initial={{
          ...EMPTY,
          grouping: { facets: ["weight-by-ten", "weight-by-hundred"] },
        }}
        strip="group"
      />,
    );
    await openActions("weight");
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    // The other facet goes by other means, long after.
    const elsewhere = screen.getByRole("button", { name: "Clear" });
    elsewhere.focus();
    fireEvent.click(elsewhere);

    expect(screen.queryByRole("button", { name: "weight options" })).toBeNull();
    expect(document.activeElement).toBe(elsewhere);
  });

  it("joins with or what is then ticked", async () => {
    render(
      <Harness
        initial={{ ...EMPTY, filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );
    await openActions("color");
    fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));
    fireEvent.click(row("shape"));
    fireEvent.click(await screen.findByRole("treeitem", { name: "round" }));

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { ...RED, either: "or-1" },
      { either: "or-1", field: "shape", operator: "IS", values: ["round"] },
    ]);
  });

  it("reads as the plain filter it was when nothing more is ticked", async () => {
    render(
      <Harness
        initial={{ ...EMPTY, filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );
    await openActions("color");
    fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([RED]);
  });

  it.each([
    ["any value", false],
    ["no value", true],
  ])("ticks under %s as it draws", (_words, negated) => {
    // Under "no value" a box is on unless excepted, as under any value.
    render(
      <Harness
        initial={{
          ...EMPTY,
          filtering: {
            rules: [
              { field: "color", negated, operator: "ANY", values: ["red"] },
            ],
          },
        }}
        strip="filter"
      />,
    );
    fireEvent.click(row("color"));

    expect(row("red").getAttribute("aria-checked")).toBe("false");
    expect(row("blue").getAttribute("aria-checked")).toBe("true");

    fireEvent.click(row("red"));

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { field: "color", negated, operator: "ANY", values: [] },
    ]);

    fireEvent.click(row("blue"));

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { field: "color", negated, operator: "ANY", values: ["blue"] },
    ]);
  });
});
