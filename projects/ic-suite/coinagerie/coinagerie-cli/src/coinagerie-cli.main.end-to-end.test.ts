import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createFileTree } from "@codebase/testing";

import { readExample } from "../testing/examples";
import { FIXTURE_OPTIONS, run, SPAWN_TIMEOUT } from "../testing/run-command";

import { environmentSchema } from "./coinagerie-cli.constants";

const START = "<!-- coinagerie:start -->";

/** The words of the `minimal-config` example, one file per language. */
const POLYGLOT_WORDS = [
  "angle",
  "book",
  "cloud",
  "color",
  "config",
  "cover",
  "datum",
  "def",
  "degree",
  "dome",
  "elevation",
  "from",
  "header",
  "infrastructure",
  "lead",
  "length",
  "limit",
  "location",
  "log",
  "magnitude",
  "max",
  "meter",
  "mirror",
  "motor",
  "name",
  "night",
  "note",
  "observer",
  "panel",
  "park",
  "primary",
  "red",
  "reserve",
  "resource",
  "return",
  "roster",
  "rotate",
  "script",
  "select",
  "service",
  "site",
  "slot",
  "speed",
  "sql",
  "src",
  "star",
  "state",
  "style",
  "target",
  "telescope",
];

/** Runs `coinagerie measure` over a failure example, with its `<name>.config.ts`. */
async function runCheckFailure(
  root: string,
  name: string,
  ...flags: string[]
): ReturnType<typeof run> {
  return run(root, ["measure", "--config", `${name}.config.ts`, ...flags]);
}

describe("main end-to-end suite", () => {
  /** Stages an example's project, removed after the case that asked for it. */
  function stage(
    exampleName: string,
    overrides: Record<string, string> = {},
  ): string {
    const root = createFileTree(
      { ...readExample(exampleName), ...overrides },
      FIXTURE_OPTIONS,
    );
    return root;
  }

  describe("environment schema e2e", () => {
    it("allows an empty schema by default", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).toStrictEqual({});
    });
  });

  it(
    "prints the glossary of every language and writes nothing when asked for a format",
    async () => {
      const staged = stage("minimal-config");

      const result = await run(staged, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--format",
        "markdown",
      ]);
      const words = [
        ...result.standardOutput.matchAll(/^- \*\*(.+)\*\*:/gmu),
      ].map(([, word]) => word);

      expect(result.exitCode).toBe(0);
      expect(result.standardOutput).toContain(START);
      expect(result.standardOutput).toContain("## 🪙 Coinagerie");
      expect(words).toStrictEqual(POLYGLOT_WORDS.toSorted());
      expect(result.standardOutput).not.toContain("hidden");
      expect(existsSync(path.join(staged, "README.md"))).toBe(false);
    },
    SPAWN_TIMEOUT,
  );

  it(
    "fails a check naming every missing word",
    async () => {
      const staged = stage("check-failures");

      const result = await runCheckFailure(staged, "missing", "--check");

      expect(result.exitCode).toBe(1);
      expect(result.standardError).toContain("angle");
      expect(result.standardError).toContain("service");
      expect(result.standardError).toContain(
        path.join(staged, "glossaries", "missing.md"),
      );
    },
    SPAWN_TIMEOUT,
  );

  it(
    "fails a check naming every stale word, and passes one whose definitions are empty",
    async () => {
      const staged = stage("check-failures");

      const stale = await runCheckFailure(staged, "stale", "--check");
      const empty = await runCheckFailure(staged, "undefined", "--check");

      expect(stale.exitCode).toBe(1);
      expect(stale.standardError).toContain("vanished");
      expect(empty.exitCode).toBe(0);
    },
    SPAWN_TIMEOUT * 2,
  );

  it(
    "writes a glossary that then checks clean, keeps definitions, and does not change on a second write",
    async () => {
      const staged = stage("check-failures");
      const glossaryPath = path.join(staged, "glossaries", "stale.md");

      const written = await runCheckFailure(staged, "stale", "--write");
      const content = readFileSync(glossaryPath, "utf8");
      const checked = await runCheckFailure(staged, "stale", "--check");
      const rewritten = await runCheckFailure(staged, "stale", "--write");

      expect(written.exitCode).toBe(0);
      expect(content).toContain(
        "- **angle**: The gap between two bodies.\n  Measured in degrees.\n",
      );
      expect(content).toContain("- **phase**:\n");
      expect(content).not.toContain("vanished");
      expect(checked.exitCode).toBe(0);
      expect(rewritten.exitCode).toBe(0);
      expect(readFileSync(glossaryPath, "utf8")).toBe(content);
    },
    SPAWN_TIMEOUT * 3,
  );

  it(
    "appends the block to a destination without anchors",
    async () => {
      const staged = stage("outputs", { "README.md": "# Fixture\n" });

      const result = await run(staged, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--write",
      ]);

      expect(result.exitCode).toBe(0);
      expect(readFileSync(path.join(staged, "README.md"), "utf8")).toContain(
        `# Fixture\n\n${START}`,
      );
    },
    SPAWN_TIMEOUT,
  );

  it.each([
    ["an unrecognized line", "unparsable"],
    ["a duplicated word", "duplicate"],
  ])(
    "refuses to write a glossary with %s, leaving it byte for byte",
    async (_case, name) => {
      const staged = stage("check-failures");
      const glossaryPath = path.join(staged, "glossaries", `${name}.md`);
      const content = readFileSync(glossaryPath, "utf8");

      const result = await runCheckFailure(staged, name, "--write");

      expect(result.exitCode).toBe(1);
      expect(result.standardError).toContain(glossaryPath);
      expect(readFileSync(glossaryPath, "utf8")).toBe(content);
    },
    SPAWN_TIMEOUT,
  );

  it(
    "reports a faulty configuration with its path",
    async () => {
      const staged = stage("configuration-failures");

      const result = await runCheckFailure(staged, "bad-shape", "--check");

      expect(result.exitCode).toBe(1);
      expect(result.standardError).toContain(
        path.join(staged, "bad-shape.config.ts"),
      );
    },
    SPAWN_TIMEOUT,
  );

  it(
    "folds word forms, merges a configured family, and leaves out excluded words",
    async () => {
      const staged = stage("folding");

      const written = await run(staged, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--output-markdown",
        "WORDS.md",
        "--write",
      ]);
      const checked = await run(staged, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--output-markdown",
        "WORDS.md",
        "--check",
      ]);

      expect(written.exitCode).toBe(0);
      expect(readFileSync(path.join(staged, "WORDS.md"), "utf8")).toContain(
        "- **aspect**:\n- **configure**:\n- **engine**:\n- **pisces**:\n- **src**:\n",
      );
      expect(checked.exitCode).toBe(0);
    },
    SPAWN_TIMEOUT * 2,
  );

  it(
    "leaves out ignored files, excluded paths, and excluded words",
    async () => {
      const staged = stage("exclusions", {
        "scratch/leftover.ts": "export const leftoverWord = 1;\n",
      });

      const result = await run(staged, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--format",
        "markdown",
      ]);

      expect(result.exitCode).toBe(0);
      expect(result.standardOutput).toContain(
        "- **harbor**:\n- **high**:\n- **tide**:\n- **water**:\n",
      );
      expect(result.standardOutput).not.toMatch(/leftover|mock|generated/u);
    },
    SPAWN_TIMEOUT,
  );

  it(
    "reads a layered glossary through exclude.words from the root glossary",
    async () => {
      const staged = stage("layered-glossaries");
      const flags = [
        "measure",
        "--config",
        "packages/billing/coinagerie.config.ts",
      ];

      const checked = await run(staged, [...flags, "--check"]);

      expect(checked.exitCode).toBe(0);
    },
    SPAWN_TIMEOUT,
  );

  it.each([
    ["an exclude.words that throws", "throwing-words"],
    ["a fold that returns an empty string", "empty-fold"],
  ])(
    "aborts on %s, naming the configuration file and writing nothing",
    async (_case, name) => {
      const staged = stage("configuration-failures");
      const glossaryPath = path.join(staged, "glossaries", "missing.md");
      const content = readFileSync(glossaryPath, "utf8");

      const result = await runCheckFailure(staged, name, "--write");

      expect(result.exitCode).toBe(1);
      expect(result.standardError).toContain(
        path.join(staged, `${name}.config.ts`),
      );
      expect(readFileSync(glossaryPath, "utf8")).toBe(content);
    },
    SPAWN_TIMEOUT,
  );

  it(
    "refuses a run with no --config, though a configuration sits in the working directory",
    async () => {
      const staged = stage("minimal-config");
      const listing = (): string[] =>
        readdirSync(staged, { recursive: true }).map(String).toSorted();
      const before = listing();

      for (const args of [
        ["measure"],
        ["measure", "--write"],
        ["measure", "--check"],
      ]) {
        const result = await run(staged, args);

        expect(result.exitCode).toBe(1);
        expect(result.standardOutput).toBe("");
        expect(result.standardError).toContain("--config is required");
      }

      expect(listing()).toStrictEqual(before);
    },
    SPAWN_TIMEOUT * 3,
  );

  it.each([
    ["both --check and --write", "minimal-config", ["--check", "--write"]],
    ["--check with no destination configured", "minimal-config", ["--check"]],
    ["--write with no destination configured", "minimal-config", ["--write"]],
  ])(
    "refuses %s",
    async (_case, exampleName, args) => {
      const staged = stage(exampleName);
      const listing = (): string[] =>
        readdirSync(staged, { recursive: true }).map(String).toSorted();
      const before = listing();

      const result = await run(staged, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        ...args,
      ]);

      expect(result.exitCode).toBe(1);
      expect(listing()).toStrictEqual(before);
    },
    SPAWN_TIMEOUT,
  );

  it(
    "takes -f as --format",
    async () => {
      const result = await run(stage("minimal-config"), [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "-f",
        "json",
      ]);

      expect(result.exitCode).toBe(0);
      expect(JSON.parse(result.standardOutput)).toHaveProperty("telescope", "");
    },
    SPAWN_TIMEOUT,
  );

  it(
    "checks when measure is given neither --check nor --write",
    async () => {
      const staged = stage("check-failures");

      const result = await runCheckFailure(staged, "stale");

      expect(result.exitCode).toBe(1);
      expect(result.standardOutput).toBe("");
      expect(result.standardError).toContain("vanished");
    },
    SPAWN_TIMEOUT,
  );

  it(
    "judges, then writes, several directories with a JSON verdict apiece",
    async () => {
      const configuration =
        'export default { exclude: { paths: ["coinagerie.config.ts"] }, outputs: [{ path: "WORDS.md", type: "markdown" }] };\n';
      const root = createFileTree(
        {
          "a/coinagerie.config.ts": configuration,
          "a/orbit.ts": "export const orbit = 1;\n",
          "b/coinagerie.config.ts": configuration,
          "b/comet.ts": "export const comet = 1;\n",
        },
        FIXTURE_OPTIONS,
      );
      const several = [
        "measure",
        "a",
        "b",
        "--project-configuration-path",
        "coinagerie.config.ts",
      ];

      const failed = await run(root, several);
      const written = await run(root, [...several, "--write"]);
      const passed = await run(root, several);
      const verdicts = (output: string): unknown => JSON.parse(output);

      expect(failed.exitCode).toBe(1);
      expect(verdicts(failed.standardOutput)).toMatchObject([
        { directory: "a", ok: false },
        { directory: "b", ok: false },
      ]);
      expect(written.exitCode).toBe(0);
      expect(readFileSync(path.join(root, "a", "WORDS.md"), "utf8")).toContain(
        "- **orbit**:\n",
      );
      expect(passed.exitCode).toBe(0);
      expect(verdicts(passed.standardOutput)).toMatchObject([
        { directory: "a", ok: true },
        { directory: "b", ok: true },
      ]);
    },
    SPAWN_TIMEOUT * 3,
  );

  it.each([
    ["no command", [], "error: no command named"],
    ["collect", ["collect"], "error: unknown command 'collect'"],
    [
      "batch",
      ["batch", "a", "--project-configuration-path", "c.ts"],
      "unknown",
    ],
    ["a flag without a command", ["--config", "c.ts"], "unknown option"],
  ])(
    "prints the help and fails on %s",
    async (_case, args, reason) => {
      const result = await run(stage("minimal-config"), args);

      expect(result.exitCode).not.toBe(0);
      expect(result.standardOutput).toBe("");
      expect(result.standardError).toContain(reason);
      expect(result.standardError).toContain("compare [options]");
      expect(result.standardError).toContain("measure [options]");
    },
    SPAWN_TIMEOUT,
  );

  it.each([
    [["measure", "--config"], "--config <config>' argument missing"],
    [["measure", "--format"], "--format <format>' argument missing"],
    [["compare"], "--project-configuration-path <path>' not specified"],
    [["compare", "--base"], "--base <ref>' argument missing"],
    [["compare", "--head"], "--head <ref>' argument missing"],
    [["compare", "--maximum-characters"], "argument missing"],
  ])(
    "refuses %o with a reason and no stack trace",
    async (args, reason) => {
      const result = await run(stage("minimal-config"), args);

      expect(result.exitCode).not.toBe(0);
      expect(result.standardOutput).toBe("");
      expect(result.standardError).toContain(reason);
      expect(result.standardError).not.toContain("    at ");
    },
    SPAWN_TIMEOUT,
  );
});
