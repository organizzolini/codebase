import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonService } from "./comparison.service";

import type { MeasuredCallStacks } from "../callidescope/modules/call-stacks/call-stacks.types";
import type { CallidescopeComparison } from "@callidescope/interface";

/** One callable of a fixture side. */
interface Row {
  breadth?: number;
  /** Rows after this one on its deepest path; its presence makes it an entry point. */
  calls?: string[] | undefined;
  /** Set on the members of one cycle. */
  cycle?: number;
  depth?: number;
  floor?: boolean;
  /** `<file>#<name>`, and `@project` when not in `app`. */
  id: string;
}

/** A stack of `names`, each calling the next, in one file. */
function chain(...names: string[]): Row[] {
  return names.map((name, index) => ({
    breadth: index === names.length - 1 ? 0 : 1,
    depth: names.length - index,
    id: `a.ts#${name}`,
    ...(index === 0
      ? { calls: names.slice(1).map((next) => `a.ts#${next}`) }
      : {}),
  }));
}

/** Compares two sides written as rows. */
async function compare(
  before: Row[],
  after: Row[],
  options: {
    projects?: { after?: string[]; before?: string[] };
    renames?: [string, string][];
    unresolved?: { after?: string[]; before?: string[] };
  } = {},
): Promise<CallidescopeComparison> {
  const { instance } = await buildTestingModule(ComparisonService);
  const service: ComparisonService = instance;

  return service.compare({
    after: {
      callStacks: side(after, options.projects?.after),
      unresolved: (options.unresolved?.after ?? []).map((address) => ({
        address,
        kind: "not-found" as const,
      })),
    },
    before: {
      callStacks: side(before, options.projects?.before),
      unresolved: (options.unresolved?.before ?? []).map((address) => ({
        address,
        kind: "ambiguous" as const,
      })),
    },
    renames: new Map(options.renames),
  });
}

/** A side as a measurement writes it. A path names the first row of an id. */
function side(rows: Row[], projectNames = ["app"]): MeasuredCallStacks {
  const ids = rows.map(({ id }) => id);

  return {
    callables: rows.map(
      ({ breadth = 0, cycle, depth = 1, floor = false, id }: Row) => {
        const [address = "", projectName = "app"] = id.split("@");

        return {
          address,
          breadth,
          depth,
          isLowerBound: floor,
          projectName,
          ...(cycle === undefined ? {} : { cycle }),
        };
      },
    ),
    entryPoints: rows.flatMap(({ calls }, index) =>
      calls === undefined
        ? []
        : [[index, ...calls.map((call) => ids.indexOf(call))]],
    ),
    projectNames,
  };
}

/** The value of a depth. */
const exact = (value: number): { isLowerBound: boolean; value: number } => ({
  isLowerBound: false,
  value,
});

describe(ComparisonService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonService);

    expect(instance).toBeInstanceOf(ComparisonService);
  });

  it("finds nothing between a measurement and itself", async () => {
    expect.hasAssertions();

    const rows = chain("one", "two", "three");

    await expect(compare(rows, rows)).resolves.toStrictEqual({
      created: [],
      deleted: [],
      unresolved: [],
      updated: [],
    });
  });

  it("creates and deletes a stack with the callables behind it", async () => {
    expect.hasAssertions();

    const { created, deleted, updated } = await compare(
      chain("old", "leaf"),
      chain("new", "other"),
    );

    expect(created).toStrictEqual([
      {
        address: "a.ts#new",
        depth: exact(2),
        frames: ["a.ts#new", "a.ts#other"],
        projectName: "app",
      },
    ]);
    expect(deleted).toStrictEqual([
      {
        address: "a.ts#old",
        depth: exact(2),
        frames: ["a.ts#old", "a.ts#leaf"],
        projectName: "app",
      },
    ]);
    expect(updated).toStrictEqual([]);
  });

  it("lists no stack for an entry point that calls nothing", async () => {
    expect.hasAssertions();

    const { created } = await compare([], [{ calls: [], id: "a.ts#idle" }]);

    expect(created).toStrictEqual([]);
  });

  it("says when the callable of a stack is still there", async () => {
    expect.hasAssertions();

    const [one = { id: "" }, two = { id: "" }] = chain("one", "two");
    const private_ = { ...one, calls: undefined };
    const idle = { breadth: 0, calls: [], depth: 1, id: "a.ts#one" };

    const becameEntry = await compare([private_, two], [one, two]);
    const stoppedCalling = await compare([one, two], [idle, two]);

    expect(becameEntry.created).toStrictEqual([
      {
        address: "a.ts#one",
        depth: exact(2),
        frames: ["a.ts#one", "a.ts#two"],
        projectName: "app",
        remains: "not-an-entry-point",
      },
    ]);
    expect(stoppedCalling.deleted).toStrictEqual([
      {
        address: "a.ts#one",
        depth: exact(2),
        frames: ["a.ts#one", "a.ts#two"],
        projectName: "app",
        remains: "calls-nothing",
      },
    ]);
  });

  it("names the last callable there on both sides that moved a stack", async () => {
    expect.hasAssertions();

    const before: Row[] = [
      { breadth: 1, calls: ["a.ts#shared"], depth: 2, id: "a.ts#one" },
      { breadth: 1, calls: ["a.ts#shared"], depth: 2, id: "a.ts#two" },
      { depth: 1, id: "a.ts#shared" },
    ];
    const path = ["a.ts#shared", "a.ts#n1", "a.ts#n2"];
    const after: Row[] = [
      { breadth: 1, calls: path, depth: 4, id: "a.ts#one" },
      { breadth: 1, calls: path, depth: 4, id: "a.ts#two" },
      { breadth: 1, depth: 3, id: "a.ts#shared" },
      { breadth: 1, depth: 2, id: "a.ts#n1" },
      { depth: 1, id: "a.ts#n2" },
    ];

    const { updated } = await compare(before, after);

    expect(updated).toStrictEqual([
      {
        address: "a.ts#shared",
        breadth: { after: 1, before: 0 },
        depth: { after: exact(3), before: exact(1) },
        entryPoints: ["a.ts#one", "a.ts#two"],
        frames: ["a.ts#one", ...path],
        framesProjectName: "app",
        projectName: "app",
      },
    ]);
  });

  it("follows the path before when a stack got shallower", async () => {
    expect.hasAssertions();

    const before = chain("one", "two", "three");
    const after = chain("one", "two");

    const { updated } = await compare(before, after);

    expect(updated).toStrictEqual([
      {
        address: "a.ts#two",
        breadth: { after: 0, before: 1 },
        depth: { after: exact(1), before: exact(2) },
        entryPoints: ["a.ts#one"],
        projectName: "app",
      },
    ]);
  });

  it("counts a row above the cause of a shallower stack under it", async () => {
    expect.hasAssertions();

    const before: Row[] = [
      {
        breadth: 1,
        calls: ["a.ts#mid", "a.ts#low", "a.ts#leaf"],
        depth: 4,
        id: "a.ts#e",
      },
      { breadth: 2, depth: 3, id: "a.ts#mid" },
      { breadth: 1, depth: 2, id: "a.ts#low" },
      { depth: 1, id: "a.ts#leaf" },
    ];
    const after: Row[] = [
      {
        breadth: 1,
        calls: ["a.ts#mid", "a.ts#low"],
        depth: 3,
        id: "a.ts#e",
      },
      { breadth: 1, depth: 2, id: "a.ts#mid" },
      { depth: 1, id: "a.ts#low" },
      { depth: 1, id: "a.ts#leaf" },
    ];

    const { updated } = await compare(before, after);

    expect(updated).toMatchObject([
      { address: "a.ts#low", entryPoints: ["a.ts#e"] },
      { address: "a.ts#mid", countedCause: "a.ts#low", entryPoints: [] },
    ]);
  });

  it("counts the other member of a cycle under the one named", async () => {
    expect.hasAssertions();

    const fixture = (after: boolean): Row[] => {
      const more = after ? 1 : 0;

      return [
        {
          calls: ["a.ts#a", "a.ts#b", ...(after ? ["a.ts#c"] : [])],
          depth: 3 + more,
          id: "a.ts#e",
        },
        { breadth: 1 + more, cycle: 0, depth: 2 + more, id: "a.ts#a" },
        { breadth: 1 + more, cycle: 0, depth: 2 + more, id: "a.ts#b" },
        ...(after ? [{ depth: 1, id: "a.ts#c" }] : []),
      ];
    };

    const { updated } = await compare(fixture(false), fixture(true));

    expect(updated).toMatchObject([
      { address: "a.ts#a", entryPoints: ["a.ts#e"] },
      { address: "a.ts#b", countedCause: "a.ts#a", entryPoints: [] },
    ]);
  });

  it("counts nothing for a callable only the other side's path holds", async () => {
    expect.hasAssertions();

    const before: Row[] = [
      { breadth: 1, calls: ["a.ts#off"], depth: 2, id: "a.ts#one" },
      { breadth: 1, depth: 2, id: "a.ts#off" },
    ];
    const after: Row[] = [
      {
        breadth: 1,
        calls: ["a.ts#x", "a.ts#y"],
        depth: 3,
        id: "a.ts#one",
      },
      { breadth: 2, depth: 3, id: "a.ts#off" },
      { breadth: 1, depth: 2, id: "a.ts#x" },
      { depth: 1, id: "a.ts#y" },
    ];

    const { updated } = await compare(before, after);
    const off = updated.find(({ address }) => address === "a.ts#off");

    expect(off).toBeDefined();
    expect(off).not.toHaveProperty("countedCause");
  });

  it("counts nothing under a stack that moved the other way", async () => {
    expect.hasAssertions();

    const before: Row[] = [
      { breadth: 1, calls: ["a.ts#u", "a.ts#v"], depth: 4, id: "a.ts#t" },
      { breadth: 1, depth: 3, id: "a.ts#u" },
      { breadth: 1, depth: 2, id: "a.ts#v" },
    ];
    const after: Row[] = [
      { breadth: 1, calls: ["a.ts#w"], depth: 2, id: "a.ts#t" },
      { breadth: 2, depth: 4, id: "a.ts#u" },
      { breadth: 1, depth: 2, id: "a.ts#v" },
      { depth: 1, id: "a.ts#w" },
    ];

    const { updated } = await compare(before, after);
    const row = updated.find(({ address }) => address === "a.ts#u");

    expect(row).toHaveProperty("depth");
    expect(row).not.toHaveProperty("countedCause");
  });

  it("passes over a callable whose depth moved against the stack", async () => {
    expect.hasAssertions();

    const before: Row[] = [
      { breadth: 1, calls: ["a.ts#p", "a.ts#q"], depth: 3, id: "a.ts#one" },
      { breadth: 1, depth: 2, id: "a.ts#p" },
      { depth: 1, id: "a.ts#q" },
      { breadth: 1, depth: 4, id: "a.ts#h" },
      { breadth: 1, depth: 3, id: "a.ts#x" },
      { breadth: 1, depth: 2, id: "a.ts#y" },
    ];
    const after: Row[] = [
      {
        breadth: 1,
        calls: ["a.ts#h", "a.ts#x", "a.ts#y"],
        depth: 4,
        id: "a.ts#one",
      },
      { breadth: 1, depth: 2, id: "a.ts#p" },
      { depth: 1, id: "a.ts#q" },
      { breadth: 1, depth: 3, id: "a.ts#h" },
      { breadth: 1, depth: 2, id: "a.ts#x" },
      { depth: 1, id: "a.ts#y" },
    ];

    const { updated } = await compare(before, after);

    expect(updated).toStrictEqual([
      {
        address: "a.ts#one",
        depth: { after: exact(4), before: exact(3) },
        entryPoints: [],
        frames: ["a.ts#one", "a.ts#h", "a.ts#x", "a.ts#y"],
        framesProjectName: "app",
        movedOwnStack: true,
        projectName: "app",
      },
      // Shallower on a deeper stack, which explains nothing.
      {
        address: "a.ts#y",
        breadth: { after: 0, before: 1 },
        depth: { after: exact(1), before: exact(2) },
        entryPoints: [],
        projectName: "app",
      },
    ]);
  });

  it.each([
    { breadth: 2, cause: "a.ts#b", what: "the member whose breadth changed" },
    { breadth: 1, cause: "a.ts#a", what: "one member, whatever the entry" },
  ])("names $what of a cycle", async ({ breadth, cause }) => {
    expect.hasAssertions();

    const fixture = (after: boolean): Row[] => {
      const depth = after ? 1 : 0;
      const tail = after ? ["a.ts#c"] : [];

      return [
        {
          calls: ["a.ts#a", "a.ts#b", ...tail],
          depth: 3 + depth,
          id: "a.ts#e1",
        },
        {
          calls: ["a.ts#b", "a.ts#a", ...tail],
          depth: 3 + depth,
          id: "a.ts#e2",
        },
        { breadth: 1, cycle: 0, depth: 2 + depth, id: "a.ts#a" },
        {
          breadth: after ? breadth : 1,
          cycle: 0,
          depth: 2 + depth,
          id: "a.ts#b",
        },
        ...(after ? [{ depth: 1, id: "a.ts#c" }] : []),
      ];
    };

    const { updated } = await compare(fixture(false), fixture(true));

    expect(updated).toMatchObject([
      { address: cause, entryPoints: ["a.ts#e1", "a.ts#e2"] },
    ]);
  });

  it("reports an entry point that is its own cause as a plain update", async () => {
    expect.hasAssertions();

    const before: Row[] = [
      {
        breadth: 1,
        calls: ["a.ts#two", "a.ts#three"],
        depth: 3,
        id: "a.ts#one",
      },
      { breadth: 1, depth: 2, id: "a.ts#two" },
      { depth: 1, id: "a.ts#three" },
    ];
    const after: Row[] = [
      { breadth: 1, calls: ["a.ts#three"], depth: 2, id: "a.ts#one" },
      { breadth: 1, depth: 2, id: "a.ts#two" },
      { depth: 1, id: "a.ts#three" },
    ];
    // The path after holds nothing that changed but `one` itself.
    const { updated } = await compare(before, after);

    expect(updated).toStrictEqual([
      {
        address: "a.ts#one",
        depth: { after: exact(2), before: exact(3) },
        entryPoints: [],
        movedOwnStack: true,
        projectName: "app",
      },
    ]);
  });

  it("shows no stack for a deeper callable that is on no path", async () => {
    expect.hasAssertions();

    const { updated } = await compare(
      [{ breadth: 1, depth: 2, id: "a.ts#off" }],
      [{ breadth: 2, depth: 3, id: "a.ts#off" }],
    );

    expect(updated).toMatchObject([{ frames: [] }]);
  });

  it("says which side a declared entry point resolved nowhere on", async () => {
    expect.hasAssertions();

    await expect(
      compare([], [], {
        unresolved: { after: ["a.ts#no"], before: ["b.ts#x"] },
      }),
    ).resolves.toMatchObject({
      unresolved: [
        { address: "b.ts#x", kind: "ambiguous", side: "before" },
        { address: "a.ts#no", kind: "not-found", side: "after" },
      ],
    });
  });

  it("takes a renamed file for the same one", async () => {
    expect.hasAssertions();

    const before = chain("one", "two").map((row) => ({
      ...row,
      calls: row.calls?.map((call) => call.replace("a.ts", "old.ts")),
      id: row.id.replace("a.ts", "old.ts"),
    }));

    await expect(
      compare(before, chain("one", "two"), {
        renames: [["old.ts", "a.ts"]],
      }),
    ).resolves.toStrictEqual({
      created: [],
      deleted: [],
      unresolved: [],
      updated: [],
    });
  });

  it("pairs same-named callables in source order, and keeps the surplus", async () => {
    expect.hasAssertions();

    const step: Row = { calls: ["a.ts#leaf"], depth: 2, id: "a.ts#step" };
    const leaf: Row = { depth: 1, id: "a.ts#leaf" };

    const removed = await compare([step, step, leaf], [step, leaf]);
    const added = await compare([step, leaf], [step, step, leaf]);

    expect(removed.deleted).toHaveLength(1);
    expect(removed.created).toStrictEqual([]);
    expect(added.created).toHaveLength(1);
  });

  it("calls a depth unchanged when only its floor flag did", async () => {
    expect.hasAssertions();

    const floor = chain("one", "two").map((row) => ({ ...row, floor: true }));

    await expect(compare(chain("one", "two"), floor)).resolves.toStrictEqual({
      created: [],
      deleted: [],
      unresolved: [],
      updated: [],
    });
  });

  it("reports a wider callable that is on no stack", async () => {
    expect.hasAssertions();

    const { updated } = await compare(
      [{ breadth: 1, id: "a.ts#wide" }],
      [{ breadth: 3, id: "a.ts#wide" }],
    );

    expect(updated).toStrictEqual([
      {
        address: "a.ts#wide",
        breadth: { after: 3, before: 1 },
        entryPoints: [],
        projectName: "app",
      },
    ]);
  });

  it("covers only the projects a side was scoped to", async () => {
    expect.hasAssertions();

    const before: Row[] = [{ breadth: 1, id: "l.ts#far@lib" }];
    const after: Row[] = [{ breadth: 2, id: "l.ts#far@lib" }];

    await expect(compare(before, after)).resolves.toMatchObject({
      updated: [],
    });
  });

  it("creates every stack of a project only one side has", async () => {
    expect.hasAssertions();

    const { created } = await compare([], chain("one", "two"), {
      projects: { before: [] },
    });

    expect(created.map(({ address }) => address)).toStrictEqual(["a.ts#one"]);
  });

  it("sorts by project, then the biggest change, then address", async () => {
    expect.hasAssertions();

    const wide = (id: string, breadth: number): Row => ({ breadth, id });
    const { updated } = await compare(
      [
        wide("c.ts#c", 1),
        wide("b.ts#b", 1),
        wide("a.ts#a", 1),
        wide("z.ts#z@api", 1),
      ],
      [
        wide("c.ts#c", 2),
        wide("b.ts#b", 2),
        wide("a.ts#a", 5),
        wide("z.ts#z@api", 2),
      ],
      { projects: { after: ["app", "api"] } },
    );

    expect(updated.map(({ address }) => address)).toStrictEqual([
      "z.ts#z",
      "a.ts#a",
      "b.ts#b",
      "c.ts#c",
    ]);
  });
});
