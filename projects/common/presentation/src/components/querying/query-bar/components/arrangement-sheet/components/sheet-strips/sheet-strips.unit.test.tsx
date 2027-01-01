import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../../../attribute-menu/attribute-menu.fixtures";

import { SheetStrips } from "./sheet-strips";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../../../query-bar.types";

const CATALOG: QueryCatalog = {
  attributes: SAMPLE_ATTRIBUTES,
  displays: [],
  layouts: [],
  views: [],
};
const QUERY: QueryState = { display: [], layout: "table" };

describe(SheetStrips, () => {
  beforeEach(() => {
    cleanup();
  });

  it("draws the sheet's bar and closes by the words given", () => {
    render(
      <SheetStrips
        catalog={CATALOG}
        className="sheet-strips"
        closeLabel="Show them"
        onChange={vi.fn<(next: QueryState) => void>()}
        renderValuePanel={renderSampleValuePanel}
        value={QUERY}
        isPhone
      />,
    );

    expect(screen.getByTestId("query-sheet").className).toBe("sheet-strips");

    fireEvent.click(screen.getByRole("button", { name: /^Group/ }));

    expect(screen.getByRole("button", { name: "Show them" })).toBeDefined();
  });
});
