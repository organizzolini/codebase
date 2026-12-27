import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonService } from "./comparison.service";

import type {
  CoinagerieComparison,
  CoinagerieMeasurement,
} from "@coinagerie/interface";

/** A measurement of projects, each at `packages/<name>` unless said. */
function measurement(
  projects: Record<string, Record<string, string>>,
  roots: Record<string, string> = {},
): CoinagerieMeasurement {
  return {
    projects: Object.entries(projects).map(([name, words]) => ({
      name,
      root: roots[name] ?? `packages/${name}`,
      words: new Map(Object.entries(words)),
    })),
  };
}

/** Each project of both sides, none having moved. */
function stay({
  after,
  before,
}: {
  after: CoinagerieMeasurement;
  before: CoinagerieMeasurement;
}): Map<string, string> {
  const roots = new Set(after.projects.map(({ root }) => root));

  return new Map(
    before.projects.flatMap(({ root }) =>
      roots.has(root) ? [[root, root]] : [],
    ),
  );
}

const NOTHING = { created: [], deleted: [], moved: [], redefined: [] };

describe(ComparisonService, () => {
  let service: ComparisonService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ComparisonService));
  });

  /** What two measurements differ in, no project having moved. */
  function compare(sides: Parameters<typeof stay>[0]): CoinagerieComparison {
    return service.compare({ ...sides, moves: stay(sides) });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonService);

    expect(instance).toBeInstanceOf(ComparisonService);
  });

  it("finds nothing between a measurement and itself", () => {
    const side = measurement({ app: { gather: "To collect." }, lib: {} });

    expect(compare({ after: side, before: side })).toStrictEqual(NOTHING);
  });

  it("moves a word that left three projects for one, listing each definition", () => {
    const before = measurement({
      app: { gather: "To collect." },
      cli: { gather: "To collect." },
      configuration: {},
      lib: { gather: "" },
    });
    const after = measurement({
      app: {},
      cli: {},
      configuration: { gather: "To bring together." },
      lib: {},
    });

    expect(compare({ after, before })).toStrictEqual({
      ...NOTHING,
      moved: [
        {
          after: [
            { definition: "To bring together.", projects: ["configuration"] },
          ],
          before: [
            { definition: "To collect.", projects: ["app", "cli"] },
            { definition: "", projects: ["lib"] },
          ],
          word: "gather",
        },
      ],
    });
  });

  it("reports a word both moved and, where it stayed, redefined", () => {
    const before = measurement({
      app: { parse: "Old." },
      cli: { parse: "Old." },
      lib: {},
    });
    const after = measurement({
      app: {},
      cli: { parse: "New." },
      lib: { parse: "New." },
    });

    const comparison = compare({ after, before });

    expect(comparison.moved.map(({ word }) => word)).toStrictEqual(["parse"]);
    expect(comparison.redefined).toStrictEqual([
      { after: "New.", before: "Old.", projects: ["cli"], word: "parse" },
    ]);
  });

  it("says which projects already list a created word, sorted by word", () => {
    const before = measurement({ app: {}, lib: { token: "A piece." } });
    const after = measurement({
      app: { alpha: "", omega: "Last.", token: "" },
      lib: { token: "A piece." },
    });

    expect(compare({ after, before }).created).toStrictEqual([
      {
        alsoIn: [],
        listings: [{ definition: "", projects: ["app"] }],
        word: "alpha",
      },
      {
        alsoIn: [],
        listings: [{ definition: "Last.", projects: ["app"] }],
        word: "omega",
      },
      {
        alsoIn: ["lib"],
        listings: [{ definition: "", projects: ["app"] }],
        word: "token",
      },
    ]);
  });

  it("names unmeasured projects whose glossaries list a created word", () => {
    const before = measurement({ lib: { token: "A piece." } });
    const after = {
      ...measurement({ app: { token: "" }, lib: { token: "A piece." } }),
      glossaries: [
        { name: "zoo", words: ["token"] },
        { name: "api", words: ["token"] },
        { name: "cli", words: ["other"] },
      ],
    };

    expect(
      compare({ after, before }).created.map(({ alsoIn }) => alsoIn),
    ).toStrictEqual([["api", "lib", "zoo"]]);
  });

  it("lists the words of a project on one side only as created or deleted", () => {
    const before = measurement({ old: { gone: "" } });
    const after = measurement({ fresh: { fresh: "" } });

    const comparison = compare({ after, before });

    expect(comparison.deleted).toStrictEqual([
      { listings: [{ definition: "", projects: ["old"] }], word: "gone" },
    ]);
    expect(comparison.created.map(({ word }) => word)).toStrictEqual(["fresh"]);
  });

  it("redefines a word once for the projects with the same change", () => {
    const before = measurement({
      app: { leaf: "Gone.", node: "" },
      lib: { leaf: "Old.", node: "" },
    });
    const after = measurement({
      app: { leaf: "", node: "A vertex." },
      lib: { leaf: "New.", node: "A vertex." },
    });

    expect(compare({ after, before }).redefined).toStrictEqual([
      { after: "", before: "Gone.", projects: ["app"], word: "leaf" },
      { after: "New.", before: "Old.", projects: ["lib"], word: "leaf" },
      {
        after: "A vertex.",
        before: "",
        projects: ["app", "lib"],
        word: "node",
      },
    ]);
  });

  it("ignores a change of white space alone", () => {
    const before = measurement({ app: { node: "A  vertex,\n  of a graph. " } });
    const after = measurement({ app: { node: "A vertex, of a graph." } });

    expect(compare({ after, before })).toStrictEqual(NOTHING);
  });

  it("treats `constructor` and `__proto__` as words", () => {
    const before = measurement({ app: {} });
    const after: CoinagerieMeasurement = {
      projects: [
        {
          name: "app",
          root: "packages/app",
          words: new Map([
            ["__proto__", "A link."],
            ["constructor", ""],
          ]),
        },
      ],
    };

    expect(
      compare({ after, before }).created.map(({ word }) => word),
    ).toStrictEqual(["__proto__", "constructor"]);
  });

  it("compares a moved and renamed project with what it was", () => {
    const before = measurement({ app: { gone: "", node: "" } });
    const after = measurement(
      { graph: { node: "" } },
      { graph: "libraries/graph" },
    );
    const moves = new Map([["packages/app", "libraries/graph"]]);

    expect(service.compare({ after, before, moves })).toStrictEqual({
      ...NOTHING,
      deleted: [
        { listings: [{ definition: "", projects: ["graph"] }], word: "gone" },
      ],
    });
  });

  it("leaves out a project that moved to a folder not measured", () => {
    const before = measurement({ app: { node: "" } });
    const after = measurement(
      { fresh: { nest: "" } },
      { fresh: "packages/app" },
    );
    const moves = new Map([["packages/app", "libraries/app"]]);

    expect(service.compare({ after, before, moves })).toStrictEqual({
      ...NOTHING,
      created: [
        {
          alsoIn: [],
          listings: [{ definition: "", projects: ["fresh"] }],
          word: "nest",
        },
      ],
    });
  });

  it("reports a deleted project's words when another moves into its folder", () => {
    const before = measurement(
      { gone: { stale: "" }, kept: { node: "" } },
      { gone: "packages/home", kept: "packages/kept" },
    );
    const after = measurement(
      { kept: { node: "" } },
      { kept: "packages/home" },
    );
    const moves = new Map([["packages/kept", "packages/home"]]);

    expect(service.compare({ after, before, moves })).toStrictEqual({
      ...NOTHING,
      deleted: [
        { listings: [{ definition: "", projects: ["gone"] }], word: "stale" },
      ],
    });
  });

  it("keeps apart two projects that share a manifest name", () => {
    const twins = {
      projects: [
        { name: "twin", root: "a", words: new Map([["gather", ""]]) },
        { name: "twin", root: "b", words: new Map([["nest", ""]]) },
      ],
    };
    const one = { projects: twins.projects.slice(1) };

    expect(compare({ after: twins, before: twins })).toStrictEqual(NOTHING);
    expect(compare({ after: one, before: twins })).toStrictEqual({
      ...NOTHING,
      deleted: [
        { listings: [{ definition: "", projects: ["twin"] }], word: "gather" },
      ],
    });
    expect(compare({ after: twins, before: one })).toStrictEqual({
      ...NOTHING,
      created: [
        {
          alsoIn: [],
          listings: [{ definition: "", projects: ["twin"] }],
          word: "gather",
        },
      ],
    });
  });
});
