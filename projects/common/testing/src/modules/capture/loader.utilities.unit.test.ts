import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

import { describe, expect, it } from "vitest";

import { loadTypescriptInChildren } from "./loader.utilities";

// 🧪 Tests

describe(loadTypescriptInChildren, () => {
  it("gives a child node the loader by path, so any folder can start one", () => {
    loadTypescriptInChildren("/repository/tsconfig.json");

    const printed = execFileSync(
      process.execPath,
      ["-p", "process.env.SWC_NODE_PROJECT"],
      { cwd: tmpdir(), encoding: "utf8" },
    );

    expect(printed).toBe("/repository/tsconfig.json\n");
    expect(process.env["NODE_OPTIONS"]).toMatch(
      /^--import=data:text\/javascript;base64,/,
    );
  });
});
