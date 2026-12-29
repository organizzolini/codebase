import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useAttributeRows } from "./use-attribute-rows";

import type { QueryState } from "../../../../../../query-bar.types";
import type { AttributeView } from "../../../../attribute-menu.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;
const { toRows } = renderHook(() => useAttributeRows()).result.current;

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

const EMPTY: QueryState = { display: [], layout: "table" };

describe("toRows", () => {
  it("counts ticked ranges on their number and its root", () => {
    const typed = { field: "weight", operator: "AT_LEAST", values: ["3"] };
    const ranges = {
      field: "weight-by-ten",
      operator: "IS",
      values: ["0", "10"],
    } as const;
    const beneath = (
      rules: NonNullable<QueryState["filtering"]>["rules"],
    ): (string | undefined)[] =>
      toRows(
        {
          ...VIEW,
          picked: new Set(),
          query: { ...EMPTY, filtering: { rules } },
        },
        [{ path: ["look"] }, { path: ["look", "weight"] }],
        [],
      ).map((row) => row.beneath);

    expect(beneath([ranges])).toStrictEqual(["2 picked", "2 picked"]);
    expect(beneath([{ ...typed, operator: "AT_LEAST" }, ranges])).toStrictEqual(
      ["3 picked", "3 picked"],
    );
    expect(beneath([{ ...typed, operator: "AT_LEAST" }])).toStrictEqual([
      "1 picked",
      "Set",
    ]);
  });

  it("counts a typed number's ticked values once, beside its typed filter", () => {
    const index = indexAttributes([
      ...SAMPLE_ATTRIBUTES,
      {
        ...BARE_ATTRIBUTE,
        isFilterable: true,
        name: "Light",
        parents: [{ order: 1, slug: "weight" }],
        slug: "light",
      },
    ]);
    const picked = {
      field: "weight",
      operator: "IS",
      values: ["light"],
    } as const;
    const typed = { field: "weight", operator: "IS", values: ["90"] } as const;
    const beneath = (
      rules: NonNullable<QueryState["filtering"]>["rules"],
    ): (string | undefined)[] =>
      toRows(
        {
          ...VIEW,
          index,
          picked: new Set(rules.includes(picked) ? ["light"] : []),
          query: { ...EMPTY, filtering: { rules } },
        },
        [{ path: ["look"] }, { path: ["look", "weight"] }],
        [],
      ).map((row) => row.beneath);

    expect(beneath([picked])).toStrictEqual(["1 picked", "1 picked"]);
    expect(beneath([picked, typed])).toStrictEqual(["2 picked", "2 picked"]);
    expect(beneath([typed])).toStrictEqual(["1 picked", "Set"]);
  });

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

  it("heads each section of an attribute's values once, and no search result", () => {
    const toValue = (
      slug: string,
      section?: string,
    ): (typeof SAMPLE_ATTRIBUTES)[number] => ({
      ...BARE_ATTRIBUTE,
      isFilterable: true,
      name: slug,
      parents: [{ order: 1, slug: "color" }],
      section,
      slug,
    });
    const values = [
      toValue("plain"),
      toValue("rose", "Warm"),
      toValue("amber", "Warm"),
      toValue("teal", "Cool"),
    ];
    const view = {
      ...VIEW,
      index: indexAttributes([...SAMPLE_ATTRIBUTES, ...values]),
    };
    const headings = (trail?: string): (string | undefined)[] =>
      toRows(
        view,
        values.map(({ slug }) => ({
          path: ["look", "color", slug],
          ...(trail !== undefined && { trail }),
        })),
        [],
      ).map((row) => row.heading);

    expect(headings()).toStrictEqual([undefined, "Warm", undefined, "Cool"]);
    expect(headings("Look, Color")).toStrictEqual(values.map(() => undefined));
  });

  describe("boxState", () => {
    const boxState = (
      covered: readonly string[] | undefined,
      picked: ReadonlySet<string>,
    ): string | undefined => {
      // With nothing covered, only a value still waited on draws a box.
      const loading = new Set(covered === undefined ? ["color"] : []);
      const filter = new Map(
        covered === undefined ? [] : [["color", covered] as const],
      );
      const index = {
        ...VIEW.index,
        covered: { ...VIEW.index.covered, filter },
      };
      const view = { ...VIEW, index, loading, picked };

      return toRows(view, [{ path: ["color"] }], [])[0]?.box;
    };

    describe("states", () => {
      it.each([
        [undefined, "off"],
        [[], "off"],
        [["red", "blue"], "partial"],
        [["red"], "on"],
        [["blue"], "off"],
      ] as const)("draws a box over %s as %s", (covered, expected) => {
        expect(boxState(covered, new Set(["red"]))).toBe(expected);
      });
    });
  });
});
