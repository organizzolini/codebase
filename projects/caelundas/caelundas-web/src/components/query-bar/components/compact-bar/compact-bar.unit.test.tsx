import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { SAMPLE_ROWS } from "../../../../../testing/calendar/calendar-builders";
import { findLayoutRow } from "../../../../../testing/calendar/calendar-page";
import { periodRule } from "../../../../../testing/event-filters";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";
import { toLayoutAttributes } from "../../hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";
import { LAYOUT_OPTIONS } from "../../hooks/use-layout-parameters/layout-names.constants";

import { CompactBar } from "./compact-bar";

import type { CompactBarProperties } from "./compact-bar";

const PROPERTIES: CompactBarProperties = {
  catalog: {
    attributes: toLayoutAttributes(SAMPLE_ROWS, { layout: "timeline" }),
    displays: [],
    layouts: LAYOUT_OPTIONS,
    views: [],
  },
  grouping: {
    canCollapse: vi.fn<() => boolean>(),
    canExpand: vi.fn<() => boolean>(),
    facets: { after: [], before: [] },
    hint: undefined,
    onCollapseAll: vi.fn<() => void>(),
    onExpandAll: vi.fn<() => void>(),
  },
  layout: "timeline",
  onFollow: vi.fn<() => void>(),
  query: {
    onChange: vi.fn<() => void>(),
    onPageChange: vi.fn<() => void>(),
    pagination: { page: 1, size: 100 },
    value: { display: [], layout: "timeline-month" },
  },
  sky: { items: [], onPick: vi.fn<() => void>(), picked: [] },
  variant: "bottom",
};

/** Opens the fourth button's entries, and gives their names. */
async function openRest(): Promise<string[]> {
  fireEvent.click(screen.getByRole("button", { name: /more:/u }));
  const rest = await screen.findByTestId("sheet-rest");

  return [...rest.querySelectorAll<HTMLElement>("[data-entry]")].map(
    (entry) => entry.dataset["entry"] ?? "",
  );
}

describe(CompactBar, () => {
  beforeEach(() => {
    serveCalendarApi();
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <CompactBar
        {...PROPERTIES}
        className="compact-bar"
      />,
      { wrapper },
    );

    expect(screen.getByTestId("compact-bar").className).toBe("compact-bar");
  });

  it("draws Group, Filter and Sort, with no page but the table's", async () => {
    await renderWithSearch(<CompactBar {...PROPERTIES} />);

    expect(screen.getByRole("button", { name: /^Group/u })).toBeDefined();
    expect(screen.getByRole("button", { name: /^Sort/u })).toBeDefined();
    await expect(openRest()).resolves.toStrictEqual(["Layout"]);
  });

  it.each([
    ["timeline", {}],
    ["table", { grouping: { levels: ["type"] } }],
    ["skyfield", {}],
  ] as const)(
    "counts events on the button that closes the %s's sheet",
    async (layout, slices) => {
      await renderWithSearch(
        <CompactBar
          {...PROPERTIES}
          layout={layout}
          page={{ count: 1, page: 1, size: 100, total: 14 }}
          query={{
            ...PROPERTIES.query,
            value: { ...PROPERTIES.query.value, ...slices },
          }}
        />,
        { layout },
      );
      await openRest();

      await expect(
        screen.findByRole("button", { name: /^Show \d+ events?$/u }),
      ).resolves.toBeDefined();
    },
  );

  it("says the layout's hint in the Group list", async () => {
    await renderWithSearch(
      <CompactBar
        {...PROPERTIES}
        grouping={{ ...PROPERTIES.grouping, hint: "The first only colors." }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /^Group/u }));

    await waitFor(() => {
      expect(screen.getByTestId("picked-list").textContent).toContain(
        "The first only colors.",
      );
    });
  });

  it("leaves the skyfield Filter, its controls behind the fourth button", async () => {
    await renderWithSearch(
      <CompactBar
        {...PROPERTIES}
        layout="skyfield"
      />,
    );

    expect(screen.queryByRole("button", { name: /^Group/u })).toBeNull();
    await expect(openRest()).resolves.toContain("Skyfield");
  });

  it("writes a picked layout to the link", async () => {
    const { getSearch } = await renderWithSearch(
      <CompactBar {...PROPERTIES} />,
    );
    await openRest();
    fireEvent.click(screen.getByRole("button", { name: /^Layout/u }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Table/u }));

    await waitFor(() => {
      expect(getSearch().layout).toBe("table");
    });
  });

  it("writes a picked timeline period to the link as its days", async () => {
    const { getSearch } = await renderWithSearch(
      <CompactBar {...PROPERTIES} />,
    );
    await openRest();
    fireEvent.click(screen.getByRole("button", { name: /^Layout/u }));
    fireEvent.click(await findLayoutRow("timeline-week"));

    await waitFor(() => {
      expect(getSearch().layout).toBe("timeline");
    });

    expect(getSearch().filtering?.rules).toStrictEqual([
      periodRule("this-week"),
    ]);
  });
});
