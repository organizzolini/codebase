import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ParentService } from "./parent.service";

import type { FolderReader } from "./parent.types";

/** A reader over an in-memory tree: every prefix is a folder, a dot-extension marks a file. */
function readerOf(paths: readonly string[]): FolderReader {
  const all = new Set<string>();

  for (const entry of paths) {
    const segments = entry.split("/");

    for (let length = 1; length <= segments.length; length += 1) {
      all.add(segments.slice(0, length).join("/"));
    }
  }

  return {
    children: (directory) => {
      return [...all]
        .filter((candidate) => {
          return (
            candidate.startsWith(`${directory}/`) &&
            !candidate.slice(directory.length + 1).includes("/")
          );
        })
        .map((candidate) => candidate.slice(directory.length + 1));
    },
    isFile: (candidate) => /\.\w+$/.test(candidate),
  };
}

describe(ParentService, () => {
  let service: ParentService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ParentService));
  });

  const scopeRoot = "app/src/components";
  const reader = readerOf([
    "app/src/components/events-calendar/events-calendar.tsx",
    "app/src/components/events-calendar/components/day-cell/day-cell.tsx",
    "app/src/components/events-calendar/components/day-cell/components/badge/components/dot/dot.tsx",
    "app/src/components/events-calendar/loose/stray/stray.tsx",
  ]);

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ParentService);

    expect(instance).toBeInstanceOf(ParentService);
  });

  it("finds a top-level parent", () => {
    expect(
      service.resolveParentDirectory({
        parent: "events-calendar",
        reader,
        scopeRoot,
      }),
    ).toBe("app/src/components/events-calendar/components");
  });

  it("finds a parent three levels deep", () => {
    expect(
      service.resolveParentDirectory({ parent: "dot", reader, scopeRoot }),
    ).toBe(
      "app/src/components/events-calendar/components/day-cell/components/badge/components/dot/components",
    );
  });

  it("places a unit of another kind in that kind's folder", () => {
    const mixed = readerOf([
      "app/src/components/search/search.tsx",
      "app/src/components/search/hooks/use-query/use-query.ts",
    ]);
    const shared = { childFolder: "hooks", reader: mixed, scopeRoot };

    expect(
      service.resolveParentDirectory({ ...shared, parent: "search" }),
    ).toBe("app/src/components/search/hooks");
    expect(
      service.resolveParentDirectory({ ...shared, parent: "use-query" }),
    ).toBe("app/src/components/search/hooks/use-query/hooks");
  });

  it.each([
    [["src/components/*", "src/components/**/components/*"], "components"],
    [["src/components/**/hooks/use-*"], "hooks"],
    [["src/components/**/hooks/*/use-*.ts"], "hooks"],
    [["src/components/card"], undefined],
    [["*"], undefined],
    [undefined, undefined],
  ])("reads the folder new units sit in from %j", (patterns, expected) => {
    expect(service.resolveChildFolder(patterns)).toBe(expected);
  });

  it("refuses an unknown parent, naming the scope root", () => {
    expect(() =>
      service.resolveParentDirectory({ parent: "stray", reader, scopeRoot }),
    ).toThrow(`No unit named stray under ${scopeRoot}`);
    expect(() =>
      service.resolveParentDirectory({ parent: "missing", reader, scopeRoot }),
    ).toThrow(`No unit named missing under ${scopeRoot}`);
  });

  it("refuses a name matching two units, listing both paths", () => {
    const twice = readerOf([
      "app/src/components/a/components/card/card.tsx",
      "app/src/components/card/card.tsx",
    ]);

    expect(() =>
      service.resolveParentDirectory({
        parent: "card",
        reader: twice,
        scopeRoot,
      }),
    ).toThrow("app/src/components/a/components/card, app/src/components/card");
  });
});
