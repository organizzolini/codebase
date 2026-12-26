import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { indexAttributes } from "../attribute-index/attribute-index.utilities";

import { toRows } from "./attribute-row.utilities";

import type { AttributeView } from "../../attribute-menu.types";

// 🔐 Private Constants

const VIEW: AttributeView = {
  either: undefined,
  failed: new Set(),
  index: indexAttributes(SAMPLE_ATTRIBUTES),
  limits: undefined,
  loading: new Set(),
  picked: new Set(["red"]),
  places: new Map(),
  query: { display: [], layout: "table" },
  strip: "filter",
};

describe(toRows, () => {
  it("draws what is picked beneath and what values are waiting on", () => {
    const rows = toRows(
      { ...VIEW, failed: new Set(["shape"]) },
      [{ path: ["look", "color"] }, { path: ["look", "shape"] }],
      ["look", "color"],
    );

    expect(
      rows.map(({ beneath, blocked, box, isExpanded }) => ({
        beneath,
        blocked,
        box,
        isExpanded,
      })),
    ).toStrictEqual([
      {
        beneath: "1 picked",
        blocked: undefined,
        box: "partial",
        isExpanded: true,
      },
      {
        beneath: undefined,
        blocked: "Values could not load.",
        box: "off",
        isExpanded: false,
      },
    ]);
  });
});
