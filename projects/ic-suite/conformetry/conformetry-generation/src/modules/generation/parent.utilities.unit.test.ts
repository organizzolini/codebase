import { describe, expect, it } from "vitest";

import { resolveParentDirectory } from "./parent.utilities";

import type { FolderReader } from "./generation.types";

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

describe(resolveParentDirectory, () => {
  const scopeRoot = "app/src/components";
  const reader = readerOf([
    "app/src/components/events-calendar/events-calendar.tsx",
    "app/src/components/events-calendar/components/day-cell/day-cell.tsx",
    "app/src/components/events-calendar/components/day-cell/components/badge/components/dot/dot.tsx",
    "app/src/components/events-calendar/loose/stray/stray.tsx",
  ]);

  it("finds a top-level parent", () => {
    expect(
      resolveParentDirectory({ parent: "events-calendar", reader, scopeRoot }),
    ).toBe("app/src/components/events-calendar/components");
  });

  it("finds a parent three levels deep", () => {
    expect(resolveParentDirectory({ parent: "dot", reader, scopeRoot })).toBe(
      "app/src/components/events-calendar/components/day-cell/components/badge/components/dot/components",
    );
  });

  it("refuses an unknown parent, naming the scope root", () => {
    expect(() =>
      resolveParentDirectory({ parent: "stray", reader, scopeRoot }),
    ).toThrow(`No unit named stray under ${scopeRoot}`);
    expect(() =>
      resolveParentDirectory({ parent: "missing", reader, scopeRoot }),
    ).toThrow(`No unit named missing under ${scopeRoot}`);
  });

  it("refuses a name matching two units, listing both paths", () => {
    const twice = readerOf([
      "app/src/components/a/components/card/card.tsx",
      "app/src/components/card/card.tsx",
    ]);

    expect(() =>
      resolveParentDirectory({ parent: "card", reader: twice, scopeRoot }),
    ).toThrow("app/src/components/a/components/card, app/src/components/card");
  });
});
