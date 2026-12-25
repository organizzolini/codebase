import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonReportService } from "./comparison-report.service";

import type {
  CallidescopeComparison,
  CallStackChange,
  CallStackUpdate,
} from "@callidescope/interface";

/** A comparison of nothing. */
const EMPTY: CallidescopeComparison = {
  created: [],
  deleted: [],
  updated: [],
};

/** A created or deleted stack. */
function change(
  address: string,
  overrides: Partial<CallStackChange> = {},
): CallStackChange {
  return {
    address,
    depth: { isLowerBound: false, value: 2 },
    projectName: "example",
    ...overrides,
  };
}

/** A callable that moved. */
function update(
  address: string,
  overrides: Partial<CallStackUpdate> = {},
): CallStackUpdate {
  return { address, entryPoints: [], projectName: "example", ...overrides };
}

/** A depth, exact unless said otherwise. */
const depth = (
  value: number,
  isLowerBound = false,
): { isLowerBound: boolean; value: number } => ({ isLowerBound, value });

describe(ComparisonReportService, () => {
  let service: ComparisonReportService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ComparisonReportService);
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonReportService);

    expect(instance).toBeInstanceOf(ComparisonReportService);
  });

  it("renders nothing for an empty comparison", () => {
    expect(service.render({ comparison: EMPTY })).toBe("");
  });

  it("counts, then tables the stacks and the callables that moved", () => {
    const markdown = service.render({
      comparison: {
        created: [
          change("a.ts#made"),
          change("a.ts#called", { remains: "calls-nothing" }),
        ],
        deleted: [
          change("a.ts#gone", { depth: depth(3, true) }),
          change("a.ts#kept", { remains: "not-an-entry-point" }),
        ],
        updated: [
          update("a.ts#deeper", {
            breadth: { after: 3, before: 1 },
            depth: { after: depth(4), before: depth(3, true) },
          }),
          update("a.ts#new", {
            depth: { after: depth(2), before: undefined },
          }),
          update("a.ts#left", {
            depth: { after: undefined, before: depth(2) },
          }),
          update("a.ts#narrower", { breadth: { after: 1, before: 2 } }),
          // Only the floor flag changed, so it is neither deeper nor shallower.
          update("a.ts#floored", {
            depth: { after: depth(2, true), before: depth(2) },
          }),
        ],
      },
    });

    expect(markdown).toMatchInlineSnapshot(`
      "**Call stacks:** 2 created · 2 deleted · 2 deeper · 1 shallower · 1 wider · 1 narrower

      **Created and deleted**

      | Change | Entry point | Depth | Note |
      | --- | --- | --- | --- |
      | created | <code>a.ts#made</code> | 2 |  |
      | created | <code>a.ts#called</code> | 2 | existed, made no call before |
      | deleted | <code>a.ts#gone</code> | at least 3 |  |
      | deleted | <code>a.ts#kept</code> | 2 | still there, no longer an entry point |

      **Depth and breadth**

      | Callable | Depth | Breadth | Entry points moved |
      | --- | --- | --- | --- |
      | <code>a.ts#deeper</code> | at least 3 → 4 | 1 → 3 |  |
      | <code>a.ts#new</code> | new → 2 |  |  |
      | <code>a.ts#left</code> | 2 → gone |  |  |
      | <code>a.ts#narrower</code> |  | 2 → 1 |  |
      | <code>a.ts#floored</code> | 2 → at least 2 |  |  |"
    `);
  });

  it("writes names so a table, markdown and HTML leave them alone", () => {
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        created: [change("a|b.ts#map(<T>)`_x_*[0]&\\\n")],
      },
    });

    expect(markdown).toContain(
      "<code>a&#124;b.ts#map(&#60;T&#62;)&#96;&#95;x&#95;&#42;&#91;0&#93;&#38;&#92;&#10;</code>",
    );
  });

  it("folds a long list of entry points and counts the rest", () => {
    const entryPoints = Array.from(
      { length: 27 },
      (_, index) => `a.ts#e${String(index)}`,
    );
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        updated: [
          update("a.ts#two", { entryPoints: entryPoints.slice(0, 2) }),
          update("a.ts#many", { entryPoints }),
        ],
      },
    });

    expect(markdown).toContain(
      "<code>a.ts#e0</code><br><code>a.ts#e1</code> |",
    );
    expect(markdown).toContain("<details><summary>27 entry points</summary>");
    expect(markdown).toContain("…and 2 more</details>");
    expect(markdown).not.toContain("a.ts#e26");
  });

  it("folds a long table", () => {
    const created = Array.from({ length: 11 }, (_, index) =>
      change(`a.ts#e${String(index)}`),
    );

    expect(service.render({ comparison: { ...EMPTY, created } })).toContain(
      "<details><summary>Created and deleted (11)</summary>",
    );
  });

  it("leaves whole rows out, from the end, to fit", () => {
    const comparison = {
      ...EMPTY,
      created: [change("a.ts#first")],
      updated: [update("a.ts#second"), update("a.ts#third")],
    };
    const whole = service.render({ comparison });
    const shortened = service.render({
      comparison,
      maximumCharacters: whole.length - 1,
    });

    expect(shortened).toContain("a.ts#second");
    expect(shortened).not.toContain("a.ts#third");
    expect(shortened).toContain("_1 row left out to fit._");
    expect(service.render({ comparison, maximumCharacters: 0 })).toBe(
      "**Call stacks:** 1 created\n\n_3 rows left out to fit._",
    );
  });
});
