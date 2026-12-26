import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../query-bar.constants";

import { SAMPLE_ATTRIBUTES } from "./attribute-menu.fixtures";
import {
  pickedSlugs,
  toggleFilter,
  toggleLevel,
} from "./attribute-menu.utilities";
import {
  boxState,
  indexAttributes,
} from "./components/attribute-index/attribute-index.utilities";

import type { QueryFilterRule, QueryState } from "../../query-bar.types";
import type { AttributeStrip } from "./attribute-menu.types";

const INDEX = indexAttributes(SAMPLE_ATTRIBUTES);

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

const grouped = (...levels: readonly string[]): QueryState => ({
  ...EMPTY,
  grouping: { levels },
});

/** A sort, a leading minus meaning descending. */
const sorted = (...levels: readonly string[]): QueryState => ({
  ...EMPTY,
  sorting: {
    levels: levels.map((level) =>
      level.startsWith("-")
        ? { field: level.slice(1), order: "DESCENDING" }
        : { field: level, order: "ASCENDING" },
    ),
  },
});

/** Ticks or clears each slash-joined path in turn. */
const tick = (query: QueryState, ...paths: readonly string[]): QueryState =>
  paths.reduce(
    (next, path) => toggleFilter(INDEX, next, { path: path.split("/") }),
    query,
  );

const level = (
  strip: "group" | "sort",
  query: QueryState,
  path: string,
): QueryState => toggleLevel(INDEX, query, { path: path.split("/"), strip });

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

  describe("group and sort ticks", () => {
    it("adds a root in place of its first picked attribute", () => {
      const query = grouped("place", "shape", "kind", "color");

      expect(level("group", query, "look")).toStrictEqual(
        grouped("place", "look", "kind"),
      );
      expect(level("group", grouped("place"), "look")).toStrictEqual(
        grouped("place", "look"),
      );
    });

    it("leaves the other three of a root of four, in order and place", () => {
      const query = level(
        "group",
        grouped("place", "look", "kind"),
        "look/shape",
      );

      expect(query).toStrictEqual(
        grouped("place", "color", "finish", "weight-by-ten", "kind"),
      );
      expect(stateOf(query, "look", "group")).toBe("partial");
      expect(stateOf(query, "weight", "group")).toBe("on");
    });

    it("keeps a sort's direction over the attributes it splits into", () => {
      expect(
        level("sort", sorted("-look", "place"), "look/shape"),
      ).toStrictEqual(sorted("-color", "-finish", "-weight", "place"));
    });

    it("lists an attribute once when its root is split", () => {
      expect(
        level("sort", sorted("color", "look"), "look/shape"),
      ).toStrictEqual(sorted("color", "finish", "weight"));
    });

    it("groups by an attribute's first step and clears any step", () => {
      const query = level("group", EMPTY, "look/weight");

      expect(query).toStrictEqual(grouped("weight-by-ten"));
      expect(
        level("group", grouped("weight-by-hundred"), "look/weight").grouping,
      ).toBeUndefined();
    });

    it.each([
      ["record/kind", grouped("kind")],
      ["record", grouped("kind")],
      ["record", grouped("record")],
    ])("never removes a required grouping by %s", (path, query) => {
      expect(level("group", query, path)).toBe(query);
    });

    it("keeps a required grouping split from its root", () => {
      const query = grouped("record", "place");

      expect(level("group", query, "record")).toBe(query);
      expect(level("group", grouped("look", "kind"), "look")).toStrictEqual(
        grouped("kind"),
      );
    });

    it.each(["record/texture", "record/status"])(
      "leaves the query alone for %s",
      (path) => {
        expect(level("group", EMPTY, path)).toBe(EMPTY);
      },
    );
  });

  describe("every node of every menu", () => {
    const start: QueryState = {
      ...filtered(rule("status", "IS", ["open"])),
      grouping: { levels: ["kind"] },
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
      sort: ["record/kind", "record/status", "record/texture"],
    };

    it.each(["filter", "group", "sort"] as const)(
      "changes the %s query unless fixed",
      (strip) => {
        const toggle = (
          query: QueryState,
          path: readonly string[],
        ): QueryState =>
          strip === "filter"
            ? toggleFilter(INDEX, query, { path })
            : toggleLevel(INDEX, query, { path, strip });
        const kept: string[] = [];
        const stuck: string[] = [];

        for (const path of PATHS) {
          // Group and Sort list no values.
          if (strip !== "filter" && path.length > 2) continue;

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

  describe("what a query names that is not loaded", () => {
    it("ticks no values for a filter on it", () => {
      const query = filtered(rule("tone", "ANY"));

      expect([...pickedSlugs(INDEX, query, { strip: "filter" })]).toStrictEqual(
        [],
      );
    });

    it("keeps a level of it, which stands for itself", () => {
      const query = grouped("tone");

      expect([...pickedSlugs(INDEX, query, { strip: "group" })]).toStrictEqual([
        "tone",
      ]);
      expect(
        toggleLevel(INDEX, query, { path: ["look", "color"], strip: "group" })
          .grouping?.levels,
      ).toStrictEqual(["tone", "color"]);
    });

    it("changes nothing for a tick on no path", () => {
      const query = grouped("color");

      expect(toggleFilter(INDEX, query, { path: [] })).toBe(query);
      expect(toggleLevel(INDEX, query, { path: [], strip: "group" })).toBe(
        query,
      );
    });
  });

  describe("ticking an exception to any value", () => {
    it("takes it from the exceptions, keeping the others", () => {
      const query = filtered(rule("color", "ANY", ["red", "blue"]));

      expect(tick(query, "look/color/red").filtering?.rules).toStrictEqual([
        rule("color", "ANY", ["blue"]),
      ]);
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
    const typed = rule("weight", "IS", ["90"]);
    const toggle = (query: QueryState, path: string): QueryState =>
      toggleFilter(index, query, { path: path.split("/") });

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

    it("leaves a typed any value alone, ticking nothing by it", () => {
      const any = rule("weight", "ANY");

      expect([
        ...pickedSlugs(index, filtered(any), { strip: "filter" }),
      ]).toStrictEqual([]);
      expect(rulesOf(toggle(filtered(any), "look/weight/light"))).toStrictEqual(
        [any, rule("weight", "IS", ["light"])],
      );
    });

    it("keeps a typed filter as its root is ticked", () => {
      expect(rulesOf(toggle(filtered(typed), "look"))[0]).toStrictEqual(typed);
    });
  });
});
