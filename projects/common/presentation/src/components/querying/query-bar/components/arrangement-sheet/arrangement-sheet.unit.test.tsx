import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../attribute-menu/attribute-menu.fixtures";

import { ArrangementSheet } from "./arrangement-sheet";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../query-bar.types";
import type { ArrangementSheetProperties } from "./arrangement-sheet";

const EMPTY: QueryState = { display: [], layout: "table" };
const CATALOG: QueryCatalog = {
  attributes: SAMPLE_ATTRIBUTES,
  displays: [{ name: "Notes", slug: "notes" }],
  layouts: [{ name: "Table", slug: "table" }],
  views: [],
};

/** A sheet's bar over the sample catalog. */
function draw(properties: Partial<ArrangementSheetProperties> = {}): void {
  render(
    <ArrangementSheet
      catalog={CATALOG}
      onChange={vi.fn<() => void>()}
      renderValuePanel={renderSampleValuePanel}
      value={EMPTY}
      isPhone
      {...properties}
    />,
  );
}

/** The ellipsis's list, opened. */
async function openRest(): Promise<string[]> {
  fireEvent.click(screen.getByRole("button", { name: "All options" }));
  const rest = await screen.findByTestId("sheet-list");

  return [...rest.querySelectorAll<HTMLElement>("[data-entry]")].map(
    (entry) => entry.dataset["entry"] ?? "",
  );
}

describe(ArrangementSheet, () => {
  beforeEach(() => {
    cleanup();
  });

  it("draws the date range first in Filter", async () => {
    draw({
      date: {
        navigation: {
          next: vi.fn<() => void>(),
          prev: vi.fn<() => void>(),
          title: "March 2026",
          today: vi.fn<() => void>(),
        },
      },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Filter/u }));

    await waitFor(() => {
      expect(screen.getByTestId("date-row").textContent).toContain(
        "March 2026",
      );
    });
  });

  it.each<[string, Partial<ArrangementSheetProperties>]>([
    ["Show 14 results", { total: 14 }],
    [
      "Show 14 results",
      { total: 14, value: { ...EMPTY, grouping: { facets: ["shape"] } } },
    ],
    ["Show results", {}],
  ])("closes by %s, grouped or not", async (label, properties) => {
    draw(properties);
    await openRest();

    expect(screen.getByRole("button", { name: label })).toBeDefined();
  });

  it("says a page's hint in the Group list alone", async () => {
    draw({ hint: "The first facet only colors." });
    fireEvent.click(screen.getByRole("button", { name: /^Group/u }));

    await waitFor(() => {
      expect(screen.getByTestId("picked-list").textContent).toContain(
        "The first facet only colors.",
      );
    });

    fireEvent.click(screen.getByRole("button", { name: /^Sort/u }));

    expect(screen.queryByText("The first facet only colors.")).toBeNull();
  });

  it("leaves out the strips a page hides, and lists its own entries first on a phone", async () => {
    draw({
      entries: [{ label: "Sky", render: () => <p>Altitude</p> }],
      hidden: ["group", "sort", "page"],
    });

    expect(screen.queryByRole("button", { name: /^Group/u })).toBeNull();
    await expect(openRest()).resolves.toStrictEqual([
      "Sky",
      "Filter",
      "Layout",
      "Settings",
    ]);
  });

  it("opens at Settings from outside, which turning to the list ends", async () => {
    const onClose = vi.fn<() => void>();

    draw({ settingsRows: { isOpen: true, onClose } });

    await expect(
      screen.findByRole("treeitem", { name: "Notes" }),
    ).resolves.toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "All options" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("adds a page's own rows to Settings alone", async () => {
    const onPick = vi.fn<(slugs: readonly string[]) => void>();
    draw({
      settingsRows: {
        items: [{ label: "Stars", value: "stars" }],
        onPick,
        picked: [],
      },
    });
    await openRest();
    fireEvent.click(screen.getByRole("button", { name: /^Settings/u }));
    const row = await screen.findByRole("treeitem", { name: /Stars/u });
    fireEvent.click(row);

    await waitFor(() => {
      expect(onPick).toHaveBeenCalledWith(["stars"]);
    });
  });
});
