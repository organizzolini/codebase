import { describe, expect, it } from "vitest";

import { sideOf } from "./contents.utilities";

const branch = {
  after: { directory: "/after", paths: [] },
  before: { directory: "/before", paths: [] },
  files: [],
  renames: new Map<string, string>(),
  root: "/root",
};
const file = { after: "new.ts", before: "old.ts", edits: 0 };

describe(sideOf, () => {
  it.each([
    { directory: "/after", path: "new.ts", side: "after" as const },
    { directory: "/before", path: "old.ts", side: "before" as const },
  ])("reads a file on the $side side", ({ directory, path, side }) => {
    expect(sideOf({ branch, declarations: [], file, side })).toStrictEqual({
      declarations: [],
      directory,
      path,
    });
  });
});
