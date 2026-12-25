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
  unresolved: [],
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

  it("renders each project's rows under the counts, by short name", () => {
    const markdown = service.render({
      comparison: {
        created: [
          change("src/a.ts#Maker.make", {
            frames: ["src/a.ts#Maker.make", "src/b.ts#Part.cut"],
          }),
          change("src/a.ts#Maker.call", { remains: "calls-nothing" }),
          change("src/a.ts#Maker.expose", { remains: "not-an-entry-point" }),
        ],
        deleted: [
          change("src/a.ts#Maker.drop", { depth: depth(3, true) }),
          change("src/a.ts#Maker.hide", { remains: "not-an-entry-point" }),
        ],
        unresolved: [
          { address: "src/a.ts#Maker.lost", side: "before" },
          { address: "src/a.ts#Maker.gone", side: "after" },
        ],
        updated: [
          update("src/b.ts#Part.cut", {
            breadth: { after: 3, before: 1 },
            depth: { after: depth(4), before: depth(3, true) },
            entryPoints: ["src/a.ts#Maker.make"],
            frames: ["src/a.ts#Maker.make", "src/b.ts#Part.cut"],
          }),
          update("src/c.ts#Other.trim", {
            breadth: { after: 1, before: 2 },
            depth: { after: depth(2), before: depth(3) },
            projectName: "other",
          }),
          // Only the floor flag changed, so it is neither deeper nor shallower.
          update("src/c.ts#Other.floor", {
            depth: { after: depth(2, true), before: depth(2) },
            projectName: "other",
          }),
        ],
      },
    });

    expect(markdown).toMatchInlineSnapshot(`
      "**Call stacks:** 2 created · 1 deleted · 1 deeper · 1 shallower · 1 wider · 1 narrower · 1 now an entry point · 1 no longer an entry point

      **Declared entry points that resolve nowhere:** <code>src/a.ts#Maker.lost</code> (before), <code>src/a.ts#Maker.gone</code> (after)

      ### <code>example</code>

      **Created and deleted**

      | Change | Entry point | Depth | Note |
      | --- | --- | --- | --- |
      | created | <code>Maker.make</code> | 2 |  |
      | created | <code>Maker.call</code> | 2 | existed, made no call before |
      | deleted | <code>Maker.drop</code> | at least 3 |  |

      **Depth and breadth**

      | Callable | Depth | Breadth | Entry points moved |
      | --- | --- | --- | --- |
      | <code>Part.cut</code> | at least 3 → 4 | 1 → 3 | <code>Maker.make</code> |

      <details><summary>Stacks, entry point first, unnamed callbacks left out (1)</summary>

      - <code>Maker.make</code> → <b><code>Part.cut</code></b>

      </details>

      ### <code>other</code>

      **Depth and breadth**

      | Callable | Depth | Breadth | Entry points moved |
      | --- | --- | --- | --- |
      | <code>Other.trim</code> | 3 → 2 | 2 → 1 |  |
      | <code>Other.floor</code> | 2 → at least 2 |  |  |

      <details><summary>Only started or stopped being an entry point (2)</summary>

      **<code>example</code>**

      - no longer: <code>Maker.hide</code>
      - now: <code>Maker.expose</code>

      </details>"
    `);
  });

  it("adds the file only where two rows of a project would read the same", () => {
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        updated: [
          update("src/a.ts#run"),
          update("src/b.ts#run"),
          update("src/c.ts#run", { projectName: "other" }),
          update("src/d.ts#walk", {
            entryPoints: ["src/a.ts#go", "src/b.ts#go", "src/b.ts#stop"],
          }),
        ],
      },
    });

    expect(markdown).toContain("<code>run</code> <code>(src/a.ts)</code> |");
    expect(markdown).toContain("<code>run</code> <code>(src/b.ts)</code> |");
    expect(markdown).toContain("| <code>run</code> |");
    expect(markdown).toContain(
      "<code>go</code> <code>(src/a.ts)</code><br><code>go</code> <code>(src/b.ts)</code><br><code>stop</code>",
    );
  });

  it("shows one stack once, however many of its rows moved", () => {
    const frames = ["a.ts#one", "a.ts#two", "a.ts#three"];
    const deeper = { after: depth(3), before: depth(2) };
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        updated: [
          update("a.ts#two", { depth: deeper, frames }),
          update("a.ts#three", { depth: deeper, frames }),
        ],
      },
    });

    expect(markdown).toContain(
      "- <code>one</code> → <b><code>two</code></b> → <b><code>three</code></b>",
    );
    expect(markdown).toContain(
      "Stacks, entry point first, unnamed callbacks left out (1)",
    );
  });

  it("shows no stack that is the tail of another", () => {
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        created: [
          change("a.ts#two", { frames: ["a.ts#two", "a.ts#three"] }),
          change("a.ts#one", {
            frames: ["a.ts#one", "a.ts#two", "a.ts#three"],
          }),
        ],
        updated: [update("a.ts#three", { frames: ["a.ts#two", "a.ts#three"] })],
      },
    });

    expect(markdown).toContain(
      "Stacks, entry point first, unnamed callbacks left out (1)",
    );
    expect(markdown).toContain(
      "- <code>one</code> → <code>two</code> → <b><code>three</code></b>",
    );
  });

  it("lists the entry points that only changed role by name", () => {
    const deleted = ["a.ts#walk", "a.ts#build"].map((address) =>
      change(address, { remains: "not-an-entry-point" }),
    );

    expect(service.render({ comparison: { ...EMPTY, deleted } })).toContain(
      "- no longer: <code>build</code>, <code>walk</code>",
    );
  });

  it("says that a declared entry point resolved nowhere, when nothing else did", () => {
    expect(
      service.render({
        comparison: {
          ...EMPTY,
          unresolved: [{ address: "a.ts#lost", side: "before" }],
        },
      }),
    ).toBe(
      "**Declared entry points that resolve nowhere:** <code>a.ts#lost</code> (before)",
    );
  });

  it("writes names so a table, markdown and HTML leave them alone", () => {
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        created: [change("a|b.ts#map(<T>)`_x_*[0]&\\\n")],
      },
    });

    expect(markdown).toContain(
      "<code>map(&#60;T&#62;)&#96;&#95;x&#95;&#42;&#91;0&#93;&#38;&#92;&#10;</code>",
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

    expect(markdown).toContain("<code>e0</code><br><code>e1</code> |");
    expect(markdown).toContain("<details><summary>27 entry points</summary>");
    expect(markdown).toContain("…and 2 more</details>");
    expect(markdown).not.toContain("<code>e26</code>");
  });

  it("folds a long table", () => {
    const created = Array.from({ length: 11 }, (_, index) =>
      change(`a.ts#e${String(index)}`),
    );

    expect(service.render({ comparison: { ...EMPTY, created } })).toContain(
      "<details><summary>Created and deleted (11)</summary>",
    );
  });

  it("drops entry-point names, then stacks, then stacks' rows, then depth rows, to fit", () => {
    const comparison: CallidescopeComparison = {
      ...EMPTY,
      created: [
        change("a.ts#made", { frames: ["a.ts#made", "a.ts#leaf"] }),
        change("a.ts#shown", { remains: "not-an-entry-point" }),
      ],
      updated: [update("a.ts#first"), update("a.ts#second")],
    };
    const names = ["shown", "leaf", "made", "second", "first"];
    let maximumCharacters = service.render({ comparison }).length;

    // Each step shorter than the last drops the next in line, and only that.
    for (const [dropped] of names.entries()) {
      const markdown = service.render({
        comparison,
        maximumCharacters: maximumCharacters - 1,
      });

      expect(
        names.filter((name) => !markdown.includes(`<code>${name}</code>`)),
      ).toStrictEqual(names.slice(0, dropped + 1));

      maximumCharacters = markdown.length;
    }

    expect(service.render({ comparison, maximumCharacters: 0 })).toBe(
      "**Call stacks:** 1 created · 1 now an entry point\n\n_5 items left out to fit._",
    );
  });
});
