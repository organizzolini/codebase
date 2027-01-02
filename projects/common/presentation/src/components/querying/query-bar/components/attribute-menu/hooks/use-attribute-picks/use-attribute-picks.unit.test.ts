import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE, VALUED_STRIPS } from "../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useFacetToggle } from "../use-facet-toggle/use-facet-toggle";

import { useAttributePicks } from "./use-attribute-picks";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type { AttributeStrip } from "../../attribute-menu.types";

const { pickedSlugs, toFacets, toggleFilter } = renderHook(() =>
  useAttributePicks(),
).result.current;
const { toggleFacet: toggleFacetWith } = renderHook(() => useFacetToggle())
  .result.current;
const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const toggleFacet = (
  index: Parameters<typeof toggleFacetWith>[0],
  query: Parameters<typeof toggleFacetWith>[1],
  at: Omit<Parameters<typeof toggleFacetWith>[2], "toFacets">,
): ReturnType<typeof toggleFacetWith> =>
  toggleFacetWith(index, query, { ...at, toFacets });

/** Everything but `texture` can be selected. */
const INDEX = indexAttributes(
  SAMPLE_ATTRIBUTES.map((attribute) => ({ ...attribute, isSelectable: true })),
);

const EMPTY: QueryState = {
  display: [],
  filtering: { rules: [] },
  layout: "table",
};

const rule = (
  field: string,
  operator: QueryFilterRule["operator"],
  values: readonly string[] = [],
  facts: Partial<QueryFilterRule> = {},
): QueryFilterRule => ({ field, operator, values, ...facts });

const filtered = (...rules: readonly QueryFilterRule[]): QueryState => ({
  ...EMPTY,
  filtering: { rules },
});

const grouped = (...facets: readonly string[]): QueryState => ({
  ...EMPTY,
  grouping: { facets },
});

/** Ticks or clears each slash-joined path in turn. */
const tick = (query: QueryState, ...paths: readonly string[]): QueryState =>
  paths.reduce(
    (next, path) => toggleFilter(INDEX, next, { path: path.split("/") }),
    query,
  );

/** A box's state over what it covers. */
const boxState = (
  covered: readonly string[] | undefined,
  picked: ReadonlySet<string>,
): string => {
  const count = (covered ?? []).filter((slug) => picked.has(slug)).length;

  if (count === 0) return "off";

  return count === covered?.length ? "on" : "partial";
};

const stateOf = (
  query: QueryState,
  slug: string,
  strip: AttributeStrip = "filter",
): string =>
  boxState(
    INDEX.covered[strip].get(slug),
    pickedSlugs(INDEX, query, { strip }),
  );

const rulesOf = (query: QueryState): readonly QueryFilterRule[] =>
  query.filtering?.rules ?? [];

/** Every node's path, from its root. */
const PATHS: readonly (readonly string[])[] = INDEX.roots.flatMap((root) => [
  [root.slug],
  ...(INDEX.children.get(root.slug) ?? []).flatMap((attribute) => [
    [root.slug, attribute.slug],
    ...(INDEX.children.get(attribute.slug) ?? []).map((found) => [
      root.slug,
      attribute.slug,
      found.slug,
    ]),
  ]),
]);

describe("attribute menu", () => {
  describe("what a query names that is not loaded", () => {
    it("ticks no values for a filter on it", () => {
      const query = filtered(rule("tone", "ANY"));

      expect([...pickedSlugs(INDEX, query, { strip: "filter" })]).toStrictEqual(
        [],
      );
    });

    it("keeps a facet of it, which stands for itself", () => {
      const query = grouped("tone");

      expect([...pickedSlugs(INDEX, query, { strip: "group" })]).toStrictEqual([
        "tone",
      ]);
      expect(
        toggleFacet(INDEX, query, { path: ["look", "color"], strip: "group" })
          .grouping?.facets,
      ).toStrictEqual(["tone", "color"]);
    });

    it("changes nothing for a tick on no path", () => {
      const query = grouped("color");

      expect(toggleFilter(INDEX, query, { path: [] })).toBe(query);
      expect(toggleFacet(INDEX, query, { path: [], strip: "group" })).toBe(
        query,
      );
    });
  });

  describe("a typed attribute that holds values", () => {
    const index = indexAttributes([
      ...SAMPLE_ATTRIBUTES,
      ...["light", "heavy"].map((slug, order) => ({
        ...BARE_ATTRIBUTE,
        isFilterable: true,
        name: slug,
        parents: [{ order, slug: "weight" }],
        slug,
      })),
    ]);
    const toggle = (query: QueryState, path: string): QueryState =>
      toggleFilter(index, query, { path: path.split("/") });

    it("leaves a typed any value alone, ticking nothing by it", () => {
      const any = rule("weight", "ANY");

      expect([
        ...pickedSlugs(index, filtered(any), { strip: "filter" }),
      ]).toStrictEqual([]);
      expect(rulesOf(toggle(filtered(any), "look/weight/light"))).toStrictEqual(
        [any, rule("weight", "IS", ["light"])],
      );
    });

    const typed = rule("weight", "IS", ["90"]);
    it("joins a tick to no typed filter, and never reads all as any value", () => {
      const one = toggle(filtered(typed), "look/weight/light");

      expect(rulesOf(one)).toStrictEqual([
        typed,
        rule("weight", "IS", ["light"]),
      ]);
      expect(rulesOf(toggle(one, "look/weight/heavy"))).toStrictEqual([
        typed,
        rule("weight", "IS", ["light", "heavy"]),
      ]);
    });

    it("keeps a typed filter as its root is ticked", () => {
      expect(rulesOf(toggle(filtered(typed), "look"))[0]).toStrictEqual(typed);
    });
  });

  describe("filter ticks", () => {
    it.each([
      ["look/color", "color"],
      ["look", "look"],
      ["origin", "origin"],
      ["origin/place/north", "place"],
    ])("gives any value on %s", (path, field) => {
      expect(rulesOf(tick(EMPTY, path))).toStrictEqual([rule(field, "ANY")]);
    });

    it("hides everything with a value cleared from a whole attribute", () => {
      const query = tick(EMPTY, "look/color", "look/color/red");

      expect(rulesOf(query)).toStrictEqual([rule("color", "ANY", ["red"])]);
      expect(stateOf(query, "color")).toBe("partial");
      expect(stateOf(query, "red")).toBe("off");
    });

    it("lists exceptions in menu order", () => {
      const query = tick(EMPTY, "look", "look/color/blue", "look/color/red");

      expect(rulesOf(query)).toStrictEqual([
        rule("look", "ANY", ["red", "blue"]),
      ]);
    });

    it("clears an attribute implied by the whole root", () => {
      const query = tick(EMPTY, "look", "look/shape");

      expect(rulesOf(query)).toStrictEqual([
        rule("look", "ANY", ["round", "square"]),
      ]);
      expect(rulesOf(tick(query, "look/shape"))).toStrictEqual([
        rule("look", "ANY"),
      ]);
    });

    it("lists values ticked one by one, then says any of them all", () => {
      const some = tick(EMPTY, "look/color/red", "look/color/blue");

      expect(rulesOf(some)).toStrictEqual([
        rule("color", "IS", ["red", "blue"]),
      ]);
      expect(rulesOf(tick(some, "look/color/gold"))).toStrictEqual([
        rule("color", "ANY"),
      ]);
    });

    it("makes a filter for each attribute", () => {
      expect(
        rulesOf(tick(EMPTY, "look/color/red", "look/shape/round")),
      ).toStrictEqual([
        rule("color", "IS", ["red"]),
        rule("shape", "IS", ["round"]),
      ]);
    });

    it("ticks and clears a value under two attributes in both", () => {
      const both = tick(EMPTY, "look/color", "look/finish");

      expect(stateOf(tick(EMPTY, "look/color/gold"), "finish")).toBe("partial");
      expect(rulesOf(tick(both, "look/finish/gold"))).toStrictEqual([
        rule("color", "ANY", ["gold"]),
        rule("finish", "ANY", ["gold"]),
      ]);
      expect(tick(both, "look/finish/gold", "look/color/gold")).toStrictEqual(
        filtered(rule("color", "ANY"), rule("finish", "ANY")),
      );
    });

    it("lets a root absorb its attributes' own picks alone", () => {
      const own = filtered(
        rule("color", "IS", ["red"]),
        rule("shape", "ANY", ["round"], { negated: true }),
        rule("color", "CONTAINS", ["re"]),
        rule("status", "IS", ["open"]),
        rule("place", "ANY"),
      );

      expect(rulesOf(tick(own, "look"))).toStrictEqual([
        rule("color", "CONTAINS", ["re"]),
        rule("status", "IS", ["open"]),
        rule("place", "ANY"),
        rule("look", "ANY"),
      ]);
    });

    it("widens a required filter its root ticks over", () => {
      const own = filtered(
        rule("status", "IS", ["open"]),
        rule("kind", "IS", ["solid"]),
      );
      const ticked = tick(own, "record");

      expect(rulesOf(ticked)).toStrictEqual([
        rule("status", "ANY"),
        rule("record", "ANY"),
      ]);
      expect(rulesOf(tick(ticked, "record"))).toStrictEqual([
        rule("status", "ANY"),
      ]);
    });

    it.each([
      [rule("color", "IS", ["red"]), "look/color/red"],
      [rule("color", "ANY", ["red", "blue"]), "look/color/gold"],
    ])("removes a filter cleared of its last value: %o", (only, path) => {
      expect(rulesOf(tick(filtered(only), path))).toStrictEqual([]);
    });

    it.each(["record/status/open", "record/status"])(
      "keeps a required filter when %s is cleared",
      (path) => {
        const query = filtered(rule("status", "IS", ["open"]));
        const whole = filtered(rule("status", "ANY"));
        const once = path.endsWith("open") ? query : whole;

        expect(tick(once, path)).toBe(once);
      },
    );

    it("removes one of two filters on a required attribute", () => {
      const query = filtered(
        rule("status", "IS", ["open"]),
        rule("status", "IS", ["closed"]),
      );

      expect(rulesOf(tick(query, "record/status/closed"))).toStrictEqual([
        rule("status", "IS", ["open"]),
      ]);
    });

    it.each([
      [
        rule("color", "ALL_OF", ["red", "blue"]),
        rule("color", "ALL_OF", ["red", "blue", "gold"]),
        rule("color", "ALL_OF", ["blue"]),
      ],
      [
        rule("color", "IS", ["red", "blue"], { negated: true }),
        rule("color", "ANY", [], { negated: true }),
        rule("color", "IS", ["blue"], { negated: true }),
      ],
    ])("keeps the comparison of %o", (before, added, removed) => {
      expect(rulesOf(tick(filtered(before), "look/color/gold"))).toStrictEqual([
        added,
      ]);
      expect(rulesOf(tick(filtered(before), "look/color/red"))).toStrictEqual([
        removed,
      ]);
    });

    it.each([
      [rule("color", "ALL_OF", ["red"]), ["red", "blue"], "ALL_OF"],
      [rule("look", "IS", ["round"]), ["round", "blue"], "IS"],
    ] as const)(
      "adds to the first filter that picks: %o",
      (first, values, operator) => {
        const query = filtered(
          rule("color", "CONTAINS", ["x"]),
          first,
          rule("color", "IS", ["gold"]),
        );

        expect(rulesOf(tick(query, "look/color/blue"))[1]).toStrictEqual(
          rule(first.field, operator, values),
        );
      },
    );

    it("edits only the alternatives of the filter named", () => {
      const others = [
        rule("color", "IS", ["red"]),
        rule("color", "IS", ["red"], { either: "two" }),
      ];
      const query = filtered(
        ...others,
        rule("color", "IS", ["red"], { either: "one" }),
      );
      const either = "one";
      const added = toggleFilter(INDEX, query, {
        either,
        path: ["look", "shape", "round"],
      });
      const removed = toggleFilter(INDEX, added, {
        either,
        path: ["look", "color", "red"],
      });

      expect(rulesOf(removed)).toStrictEqual([
        ...others,
        rule("shape", "IS", ["round"], { either }),
      ]);
      expect([
        ...pickedSlugs(INDEX, removed, { either, strip: "filter" }),
      ]).toStrictEqual(["round"]);
    });

    it("never edits a named filter from the ordinary menu", () => {
      const named = rule("color", "IS", ["red"], { either: "one" });
      const ticked = tick(filtered(named), "look/color/red");

      expect(rulesOf(ticked)).toStrictEqual([
        named,
        rule("color", "IS", ["red"]),
      ]);
      expect(rulesOf(tick(ticked, "look/color/red"))).toStrictEqual([named]);
      expect(rulesOf(tick(filtered(named), "look"))).toStrictEqual([
        named,
        rule("look", "ANY"),
      ]);
    });

    it("never picks a disabled value by its parent's box", () => {
      const query = tick(EMPTY, "look/color/red", "look/color");

      expect(rulesOf(query)).toStrictEqual([rule("color", "ANY")]);
      expect(stateOf(query, "color")).toBe("on");
      expect(stateOf(query, "black")).toBe("off");
    });

    it.each([
      "look/color/black",
      "record/texture",
      "record/texture/rough",
      "look/weight",
      "record/label",
    ])("leaves the query alone for %s", (path) => {
      expect(tick(EMPTY, path)).toBe(EMPTY);
    });

    it("returns to the start when anything is ticked then cleared", () => {
      const changed = PATHS.map((path) => path.join("/")).filter(
        (path) =>
          JSON.stringify(tick(EMPTY, path, path)) !== JSON.stringify(EMPTY),
      );

      // A required filter stays once ticked.
      expect(changed).toStrictEqual([
        "record/status",
        "record/status/open",
        "record/status/closed",
      ]);
    });
  });

  describe("every node of every menu", () => {
    const start: QueryState = {
      ...filtered(rule("status", "IS", ["open"])),
      grouping: { facets: ["kind"] },
    };
    // What has no box, is disabled, or would remove a required filter or group.
    const fixed: Record<AttributeStrip, readonly string[]> = {
      filter: [
        "look/color/black",
        "look/weight",
        "record/status/open",
        "record/label",
        "record/texture",
        "record/texture/rough",
      ],
      group: [
        "record",
        "record/kind",
        "record/status",
        "record/label",
        "record/texture",
      ],
      select: ["look/color/black", "record/texture", "record/texture/rough"],
      sort: ["record/kind", "record/status", "record/texture"],
    };

    it.each(["filter", "group", "select", "sort"] as const)(
      "changes the %s query unless fixed",
      (strip) => {
        const toggle = (
          query: QueryState,
          path: readonly string[],
        ): QueryState =>
          strip === "filter"
            ? toggleFilter(INDEX, query, { path })
            : toggleFacet(INDEX, query, { path, strip });
        const kept: string[] = [];
        const stuck: string[] = [];

        for (const path of PATHS) {
          // Group and Sort list no values.
          if (!VALUED_STRIPS.has(strip) && path.length > 2) continue;

          const once = toggle(start, path);

          if (JSON.stringify(once) === JSON.stringify(start)) {
            kept.push(path.join("/"));
          } else if (
            JSON.stringify(toggle(once, path)) === JSON.stringify(once)
          ) {
            stuck.push(path.join("/"));
          }
        }

        expect(kept).toStrictEqual(fixed[strip]);
        // Ticked whole, the required filter can only stay.
        expect(stuck).toStrictEqual(
          strip === "filter" ? ["record/status"] : [],
        );
      },
    );
  });

  describe("ticking an exception to any value", () => {
    it("takes it from the exceptions, keeping the others", () => {
      const query = filtered(rule("color", "ANY", ["red", "blue"]));

      expect(tick(query, "look/color/red").filtering?.rules).toStrictEqual([
        rule("color", "ANY", ["blue"]),
      ]);
    });
  });

  describe("toWrittenQuery", () => {
    const { toWrittenQuery } = renderHook(() => useAttributePicks()).result
      .current;

    it("leaves any value in place when nothing replaces it", () => {
      const rule: QueryFilterRule = {
        field: "size",
        operator: "ANY",
        values: [],
      };
      const query = { ...EMPTY, filtering: { rules: [rule] } };

      expect(
        toWrittenQuery(query, { isRequired: false, next: undefined, rule }),
      ).toBe(query);
    });

    it("writes no rule when there is no rule to write or remove", () => {
      expect(
        toWrittenQuery(EMPTY, {
          isRequired: true,
          next: undefined,
          rule: undefined,
        }),
      ).toBe(EMPTY);
    });
  });
});
