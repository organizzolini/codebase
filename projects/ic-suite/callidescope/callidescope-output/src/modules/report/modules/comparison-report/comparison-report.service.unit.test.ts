import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonReportService } from "./comparison-report.service";
import { ComparisonItemsModule } from "./modules/comparison-items/comparison-items.module";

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
    const { instance } = await buildTestingModule(ComparisonReportService, {
      imports: [ComparisonItemsModule],
    });
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonReportService, {
      imports: [ComparisonItemsModule],
    });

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
          { address: "src/a.ts#Maker.lost", kind: "not-found", side: "before" },
          { address: "src/a.ts#Maker.gone", kind: "not-found", side: "after" },
        ],
        updated: [
          update("src/b.ts#Part.cut", {
            breadth: { after: 3, before: 1 },
            depth: { after: depth(4), before: depth(3, true) },
            entryPoints: ["src/a.ts#Maker.make"],
            frames: ["src/a.ts#Maker.make", "src/b.ts#Part.cut"],
            framesProjectName: "example",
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
      "## 🔬 Callidescope

      **Call stacks:** 2 created · 1 deleted · 1 deeper · 1 shallower · 1 wider · 1 narrower · 1 now an entry point · 1 no longer an entry point

      _An entry point is a function a stack starts at. Depth counts the functions on its longest chain, itself included, "at least" when a call could not be followed. Breadth is how many functions one calls directly. Bold marks the ones that changed._

      **Entry points not found:** <code>src/a.ts#Maker.lost</code> (before only), <code>src/a.ts#Maker.gone</code> (after only)

      ### <code>example</code>

      **Created and deleted**

      | Change | Entry point | Depth | Note |
      | --- | --- | --- | --- |
      | created | <code>Maker.make</code> | 2 |  |
      | created | <code>Maker.call</code> | 2 | existed, made no call before |
      | deleted | <code>Maker.drop</code> | at least 3 |  |

      **Depth and breadth**

      | Callable | Depth | Breadth | Entry points affected |
      | --- | --- | --- | --- |
      | <code>Part.cut</code> | at least 3 → 4 | 1 → 3 | <code>Maker.make</code> |

      <details><summary>Stacks, entry point first, unnamed callbacks left out (1)</summary>

      - <code>Maker.make</code> → <b><code>Part.cut</code></b>

      </details>

      ### <code>other</code>

      **Depth and breadth**

      | Callable | Depth | Breadth | Entry points affected |
      | --- | --- | --- | --- |
      | <code>Other.trim</code> | 3 → 2 | 2 → 1 | none: no stack moved because of it |
      | <code>Other.floor</code> | 2 → at least 2 |  | none: no stack moved because of it |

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

  it("names the declared entry points not found, ambiguous or invalid", () => {
    expect(
      service.render({
        comparison: {
          ...EMPTY,
          unresolved: [
            { address: "a.ts#lost", kind: "not-found", side: "before" },
            { address: "a.ts#gone", kind: "not-found", side: "before" },
            { address: "a.ts#gone", kind: "not-found", side: "after" },
            { address: "a.ts#two", kind: "ambiguous", side: "after" },
            { address: "a.ts#bad", kind: "invalid", side: "after" },
          ],
        },
      }),
    ).toBe(
      "## 🔬 Callidescope\n\n**Entry points not found:** <code>a.ts#lost</code> (before only), <code>a.ts#gone</code> (before and after) · **Ambiguous:** <code>a.ts#two</code> (after only) · **Invalid:** <code>a.ts#bad</code> (after only)",
    );
  });

  it("keeps two projects' declarations of one address apart", () => {
    const gone = { address: "a.ts#gone", kind: "not-found" as const };

    expect(
      service.render({
        comparison: {
          ...EMPTY,
          unresolved: [
            { ...gone, projectName: "x", side: "before" },
            { ...gone, projectName: "y", side: "after" },
          ],
        },
      }),
    ).toBe(
      "## 🔬 Callidescope\n\n**Entry points not found:** <code>a.ts#gone</code> in <code>x</code> (before only), <code>a.ts#gone</code> in <code>y</code> (after only)",
    );
  });

  it("starts by naming the tool", () => {
    expect(
      service.render({
        comparison: { ...EMPTY, created: [change("a.ts#made")] },
      }),
    ).toMatch(/^## 🔬 Callidescope\n\n\*\*Call stacks:/);
  });

  it("prints stacks that differ only in their start once, deepest first", () => {
    const parsed = (name: string): CallStackChange =>
      change(`a.ts#${name}`, {
        frames: [`a.ts#${name}`, "b.ts#parse", "b.ts#read"],
      });
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        created: [
          parsed("Command.parseTwo"),
          change("a.ts#Command.run", {
            frames: ["a.ts#Command.run", "c.ts#a", "c.ts#b", "c.ts#c"],
          }),
          parsed("Command.parseOne"),
          change("a.ts#Command.stop", {
            frames: ["a.ts#Command.stop", "c.ts#end"],
          }),
        ],
        updated: [
          update("a.ts#Command.parseTwo", {
            frames: ["a.ts#Command.parseTwo", "b.ts#parse", "b.ts#read"],
          }),
          update("b.ts#read", {
            frames: ["a.ts#Command.parseOne", "b.ts#parse", "b.ts#read"],
          }),
        ],
      },
    });

    expect(markdown).toContain(
      [
        "<summary>Stacks, entry point first, unnamed callbacks left out; names separated by commas share the rest of the stack (4)</summary>",
        "",
        "- <code>Command.run</code> → <code>a</code> → <code>b</code> → <code>c</code>",
        "- <code>Command.parseOne</code>, <b><code>Command.parseTwo</code></b> → <code>parse</code> → <b><code>read</code></b>",
        "- <code>Command.stop</code> → <code>end</code>",
      ].join("\n"),
    );
  });

  it("keeps stacks starting in two projects on two lines, each said once", () => {
    const from = (name: string): string[] => [
      `cli/a.ts#${name}`,
      "lib/b.ts#read",
      "lib/b.ts#parse",
    ];
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        created: [
          change("lib/c.ts#own", {
            frames: ["lib/c.ts#own", "lib/b.ts#read", "lib/b.ts#parse"],
            projectName: "lib",
          }),
        ],
        updated: ["T.start", "T.stop"].map((name) =>
          update("lib/b.ts#parse", {
            frames: from(name),
            framesProjectName: "cli",
            projectName: "lib",
          }),
        ),
      },
    });

    expect(markdown).toContain(
      [
        "- in <code>cli</code>: <code>T.start</code>, <code>T.stop</code> → <code>read</code> → <b><code>parse</code></b>",
        "- <code>own</code> → <code>read</code> → <code>parse</code>",
      ].join("\n"),
    );
  });

  it("ends a long shared line by counting the rest", () => {
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        created: Array.from({ length: 30 }, (_, index) => {
          const address = `a.ts#run${String(index + 10)}`;

          return change(address, { frames: [address, "a.ts#leaf"] });
        }),
      },
    });

    expect(markdown).toContain(
      "<code>run34</code>, …and 5 more → <code>leaf</code>",
    );
    expect(markdown).not.toContain("<code>run35</code> →");
  });

  it("takes entry points off a shared line before the line goes", () => {
    // Long, so dropping one saves more than the note about it costs.
    const names = ["one", "six", "two"].map((name) => name.repeat(12));
    const [first = "", second = "", third = ""] = names;
    const comparison: CallidescopeComparison = {
      ...EMPTY,
      created: names.map((name) =>
        change(`a.ts#${name}`, { frames: [`a.ts#${name}`, "a.ts#leaf"] }),
      ),
    };
    const whole = service.render({ comparison }) ?? "";

    expect(whole).toContain(
      `- <code>${first}</code>, <code>${second}</code>, <code>${third}</code> → <code>leaf</code>`,
    );
    expect(
      service.render({ comparison, maximumCharacters: whole.length - 1 }),
    ).toContain(
      `- <code>${first}</code>, <code>${second}</code> → <code>leaf</code>`,
    );
  });

  it("names projects by their folder, and by path where two folders match", () => {
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        created: [
          "configuration",
          "projects/ic/tool-cli",
          "projects/a/core",
          "projects/b/core",
        ].map((projectName, index) =>
          change(`a.ts#made${String(index)}`, { projectName }),
        ),
      },
    });

    expect(markdown?.match(/^### .*$/gm)).toStrictEqual([
      "### <code>configuration</code>",
      "### <code>projects/a/core</code>",
      "### <code>projects/b/core</code>",
      "### <code>tool-cli</code>",
    ]);
  });

  it("says how many entry points the deeper and shallower rows affected", () => {
    const deeper = { after: depth(3), before: depth(2) };
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        updated: [
          update("a.ts#cause", {
            depth: deeper,
            entryPoints: ["a.ts#x", "a.ts#y"],
            movedOwnStack: true,
          }),
          update("a.ts#other", { depth: deeper, entryPoints: ["a.ts#y"] }),
          update("a.ts#less", {
            depth: { after: depth(2), before: depth(3) },
            movedOwnStack: true,
          }),
        ],
      },
    });

    expect(markdown).toContain("2 deeper (3 entry points) · 1 shallower\n");
  });

  it("never leaves the entry points affected blank", () => {
    const deeper = { after: depth(3), before: depth(2) };
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        updated: [
          update("a.ts#cause", { depth: deeper, entryPoints: ["a.ts#top"] }),
          update("a.ts#above", { countedCause: "a.ts#cause", depth: deeper }),
          update("a.ts#alone", { depth: deeper }),
          update("a.ts#wide", { breadth: { after: 2, before: 1 } }),
          update("a.ts#own", { depth: deeper, movedOwnStack: true }),
          update("a.ts#both", {
            depth: deeper,
            entryPoints: ["a.ts#top"],
            movedOwnStack: true,
          }),
        ],
      },
    });
    const affected = [
      ["cause", "<code>top</code>"],
      ["above", "counted under <code>cause</code>"],
      ["alone", "none: no stack moved because of it"],
      ["wide", "none: depth unchanged"],
      ["own", "itself"],
      ["both", "itself<br><code>top</code>"],
    ];

    expect(markdown).toContain("| Entry points affected |");

    for (const [name = "", words = ""] of affected) {
      expect(markdown).toMatch(
        new RegExp(`\\| <code>${name}</code> \\|[^\n]*\\| ${words} \\|$`, "m"),
      );
    }
  });

  it("adds the file of a cause named as its row is", () => {
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        updated: [
          update("x/b.ts#Run.go", {
            countedCause: "y/a.ts#Run.go",
            depth: { after: depth(3), before: depth(2) },
            projectName: "x",
          }),
        ],
      },
    });

    expect(markdown).toContain(
      "counted under <code>Run.go</code> <code>(y/a.ts)</code>",
    );
  });

  it("says which project a stack starts in, where the heading does not", () => {
    const markdown = service.render({
      comparison: {
        ...EMPTY,
        created: [
          change("x/a.ts#main", {
            frames: ["x/a.ts#main", "x/a.ts#run"],
            projectName: "x",
          }),
          change("y/a.ts#main", {
            frames: ["y/a.ts#main", "y/a.ts#walk"],
            projectName: "y",
          }),
          change("y/b.ts#only", {
            frames: ["y/b.ts#only", "y/b.ts#leaf"],
            projectName: "y",
          }),
        ],
        updated: [
          update("y/c.ts#deep", {
            frames: ["x/c.ts#far", "y/c.ts#deep"],
            framesProjectName: "x",
            projectName: "y",
          }),
        ],
      },
    });

    expect(markdown).toContain(
      "- in <code>x</code>: <code>main</code> → <code>run</code>",
    );
    expect(markdown).toContain(
      "- in <code>y</code>: <code>main</code> → <code>walk</code>",
    );
    expect(markdown).toContain("- <code>only</code> → <code>leaf</code>");
    expect(markdown).toContain(
      "- in <code>x</code>: <code>far</code> → <b><code>deep</code></b>",
    );
  });

  it("explains its words once, above the rows", () => {
    const markdown = service.render({
      comparison: { ...EMPTY, created: [change("a.ts#made")] },
    });

    expect(markdown).toContain(
      '_An entry point is a function a stack starts at. Depth counts the functions on its longest chain, itself included, "at least" when a call could not be followed. Breadth is how many functions one calls directly. Bold marks the ones that changed._',
    );
  });

  it("never exceeds the limit, whatever it holds", { timeout: 30_000 }, () => {
    const comparison: CallidescopeComparison = {
      created: [
        change("a.ts#made", { frames: ["a.ts#made", "a.ts#leaf"] }),
        change("a.ts#also", { frames: ["a.ts#also", "a.ts#leaf"] }),
        change("a.ts#shown", { remains: "not-an-entry-point" }),
      ],
      deleted: [],
      unresolved: Array.from({ length: 50 }, (_, index) => ({
        address: `a.ts#lost${String(index)}`,
        kind: "not-found" as const,
        side: "before" as const,
      })),
      updated: [update("a.ts#first")],
    };
    const whole = (service.render({ comparison }) ?? "").length;
    const over = Array.from({ length: whole + 1 }, (_, limit) => limit).filter(
      (limit) =>
        (service.render({ comparison, maximumCharacters: limit }) ?? "")
          .length > limit,
    );

    expect(over).toStrictEqual([]);
    expect(service.render({ comparison, maximumCharacters: 900 })).toContain(
      "a.ts#lost0</code>",
    );
  });

  it(
    "shortens 5000 of each kind without rendering once per item dropped",
    { timeout: 30_000 },
    () => {
      const many = <Row>(build: (name: string) => Row): Row[] =>
        Array.from({ length: 5000 }, (_, index) =>
          build(`a.ts#e${String(index)}`),
        );
      const comparison: CallidescopeComparison = {
        created: [
          ...many((name) => change(name)),
          ...many((name) => change(name, { remains: "not-an-entry-point" })),
        ],
        deleted: [],
        unresolved: many((address) => ({
          address,
          kind: "not-found" as const,
          side: "before" as const,
        })),
        updated: many((name) =>
          update(name, { entryPoints: [name], frames: [name, "a.ts#leaf"] }),
        ),
      };
      // Every name a render shows is escaped by one call.
      const escaped = vi.spyOn(String.prototype, "replaceAll");

      const markdown =
        service.render({ comparison, maximumCharacters: 20_000 }) ?? "";
      const calls = escaped.mock.calls.length;
      escaped.mockRestore();

      expect(markdown.length).toBeLessThanOrEqual(20_000);
      // A render per item dropped is some 25,000 renders of thousands of names.
      expect(calls).toBeLessThan(20 * 8 * 5000);
    },
  );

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
    let maximumCharacters = (service.render({ comparison }) ?? "").length;

    // Each step shorter than the last drops the next in line, and only that.
    for (const [dropped] of names.entries()) {
      const markdown =
        service.render({
          comparison,
          maximumCharacters: maximumCharacters - 1,
        }) ?? "";

      expect(
        names.filter((name) => !markdown.includes(`<code>${name}</code>`)),
      ).toStrictEqual(names.slice(0, dropped + 1));

      maximumCharacters = markdown.length;
    }

    expect(service.render({ comparison, maximumCharacters: 100 })).toBe(
      "## 🔬 Callidescope\n\n**Call stacks:** 1 created · 1 now an entry point\n\n_5 items left out to fit._",
    );
    expect(service.render({ comparison, maximumCharacters: 30 })).toBe(
      "_5 items left out to fit._",
    );
    expect(
      service.render({ comparison, maximumCharacters: 0 }),
    ).toBeUndefined();
  });
});
