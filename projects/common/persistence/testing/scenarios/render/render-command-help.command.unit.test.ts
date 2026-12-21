import { describe, expect, it } from "vitest";

import { runCliCommandLine } from "../../command-line-runner";

const COMMANDS = [
  "render-directed-acyclic-graph-data",
  "render-graph-data",
  "render-tree-data",
];

/** The flags every drawing command declares. */
const SHARED_FLAGS = [
  "--dry-run",
  "--entities <glob>",
  "--output-json <path>",
  "--output-markdown <path>",
  "--overwrite",
  "--page <n>",
  "--schema <name>",
  "--source-uri <uri>",
];

describe("render commands", () => {
  it.each(COMMANDS)("lists the flags %s declares in its help", async (name) => {
    const { stdout } = await runCliCommandLine({ argv: [name, "--help"] });

    for (const flag of SHARED_FLAGS) {
      expect(stdout).toContain(flag);
    }
  });

  it.each(COMMANDS)("lists the options of %s in flag order", async (name) => {
    const { stdout } = await runCliCommandLine({ argv: [name, "--help"] });
    const flags = stdout
      .split("\n")
      .filter((line) => line.startsWith("  --"))
      .map((line) => line.trim().split(" ")[0] ?? "");

    expect(flags).toStrictEqual(flags.toSorted());
  });
});
