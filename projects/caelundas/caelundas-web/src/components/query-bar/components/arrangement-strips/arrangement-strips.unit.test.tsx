import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SAMPLE_ROWS } from "../../../../../testing/calendar/calendar-builders";

import { ArrangementStrips } from "./arrangement-strips";

import type { ArrangementStripsProperties } from "./arrangement-strips";

const PROPERTIES: ArrangementStripsProperties = {
  catalog: {
    attributes: SAMPLE_ROWS,
    displays: [],
    layouts: [],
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
  layout: "table",
  onChange: vi.fn<() => void>(),
  value: { display: [], layout: "table" },
};

const strips = (): string[] =>
  screen
    .getAllByRole("group")
    .flatMap((group) => group.getAttribute("aria-label") ?? []);

describe(ArrangementStrips, () => {
  it("applies its class name", () => {
    render(
      <ArrangementStrips
        {...PROPERTIES}
        className="arrangement-strips"
      />,
    );

    expect(screen.getByTestId("arrangement-strips").className).toBe(
      "arrangement-strips",
    );
  });

  it("draws Group, Sort, then Filter, the skyfield Filter alone", () => {
    const { rerender } = render(<ArrangementStrips {...PROPERTIES} />);

    expect(strips()).toStrictEqual(["Group", "Sort", "Filter"]);

    rerender(
      <ArrangementStrips
        {...PROPERTIES}
        layout="skyfield"
      />,
    );

    expect(strips()).toStrictEqual(["Filter"]);
  });
});
