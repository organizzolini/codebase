import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { indexAttributes } from "../attribute-index/attribute-index.utilities";

import { listMatches } from "./attribute-results.utilities";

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

describe(listMatches, () => {
  it("walks every level in menu order, naming what is above", () => {
    expect(listMatches(VIEW, " GOL ").paths).toStrictEqual([
      { path: ["look", "color", "gold"], trail: "look › color" },
      { path: ["look", "finish", "gold"], trail: "look › finish" },
    ]);
    expect(listMatches({ ...VIEW, strip: "sort" }, "gol").paths).toStrictEqual(
      [],
    );
    expect(listMatches(VIEW, " ")).toStrictEqual({ isCut: false, paths: [] });
  });
});
