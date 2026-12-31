import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createFileTree } from "@codebase/testing";

import { readExample } from "../../../testing/examples";
import {
  FIXTURE_OPTIONS,
  run,
  SPAWN_TIMEOUT,
} from "../../../testing/run-command";

const START = "<!-- coinagerie:start -->";
const END = "<!-- coinagerie:end -->";

/** `check-failures` example source: `aspect`, `angle`, `lunar`, `phase`, `service`, `src`. */
const SOURCE = readExample("check-failures", "src");

/** Both destinations, the JSON one first, and nothing else scanned. */
const CONFIGURATION = {
  "coinagerie.config.ts": [
    "export default {",
    '  exclude: { paths: ["coinagerie.config.ts", "tsconfig.json"] },',
    "  outputs: [",
    '    { path: "glossary.json", type: "json" },',
    '    { description: "Words.", path: "README.md", type: "markdown" },',
    "  ],",
    "};",
    "",
  ].join("\n"),
};

/** A configuration that sets nothing but leaving itself out of the scan. */
const MINIMAL_CONFIGURATION = {
  "coinagerie.config.ts":
    'export default { exclude: { paths: ["coinagerie.config.ts"] } };\n',
};

const JSON_WORDS = ["angle", "aspect", "lunar", "phase", "service", "src"];

/** A JSON glossary whose words are given, each with its definition. */
function glossary(entries: Record<string, string>): string {
  return `${JSON.stringify(entries, undefined, 2)}\n`;
}

/** A README whose glossary block holds exactly the given bullets. */
function readme(...bullets: string[]): string {
  return [
    "# Fixture",
    "",
    START,
    "",
    "## 🪙 Coinagerie",
    "",
    "Words.",
    "",
    ...bullets,
    "",
    END,
    "",
  ].join("\n");
}

describe("measure command with a json destination end-to-end suite", () => {
  it(
    "reports each destination's own missing and stale words",
    async () => {
      const root = createFileTree(
        {
          ...SOURCE,
          ...CONFIGURATION,
          "glossary.json": glossary({ angle: "", lunar: "", vanished: "" }),
          "README.md": readme(
            ...[...JSON_WORDS, "gone"].map((word) => `- **${word}**:`),
          ),
        },
        FIXTURE_OPTIONS,
      );

      const result = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--check",
      ]);

      expect(result.exitCode).toBe(1);
      expect(result.standardError).toContain(path.join(root, "glossary.json"));
      expect(result.standardError).toContain(path.join(root, "README.md"));
      expect(result.standardError).toContain("vanished");
      expect(result.standardError).toContain("gone");
    },
    SPAWN_TIMEOUT,
  );

  it(
    "writes both, copies no definition between them, and then checks clean",
    async () => {
      const root = createFileTree(
        {
          ...SOURCE,
          ...CONFIGURATION,
          "glossary.json": glossary({ phase: "A stage.", stale: "Gone." }),
          "README.md": readme("- **lunar**: Of the moon."),
        },
        FIXTURE_OPTIONS,
      );

      const written = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--write",
      ]);
      const checked = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--check",
      ]);
      const jsonPath = path.join(root, "glossary.json");
      const content = readFileSync(jsonPath, "utf8");
      const rewritten = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--write",
      ]);

      expect(written.exitCode).toBe(0);
      expect(content).toBe(
        glossary({
          angle: "",
          aspect: "",
          lunar: "",
          phase: "A stage.",
          service: "",
          src: "",
        }),
      );
      expect(readFileSync(path.join(root, "README.md"), "utf8")).toBe(
        readme(
          "- **angle**:",
          "- **aspect**:",
          "- **lunar**: Of the moon.",
          "- **phase**:",
          "- **service**:",
          "- **src**:",
        ),
      );
      expect(checked.exitCode).toBe(0);
      expect(rewritten.exitCode).toBe(0);
      expect(readFileSync(jsonPath, "utf8")).toBe(content);
    },
    SPAWN_TIMEOUT * 4,
  );

  it(
    "creates a json destination that does not exist yet",
    async () => {
      const root = createFileTree(
        { ...SOURCE, ...CONFIGURATION },
        FIXTURE_OPTIONS,
      );

      const result = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--write",
      ]);

      expect(result.exitCode).toBe(0);
      expect(
        JSON.parse(readFileSync(path.join(root, "glossary.json"), "utf8")),
      ).toStrictEqual(Object.fromEntries(JSON_WORDS.map((word) => [word, ""])));
    },
    SPAWN_TIMEOUT,
  );

  it.each([
    ["invalid JSON", '{ "angle": '],
    ["a non-string value", '{ "angle": 1 }'],
    ["a duplicated word", '{ "angle": "one", "angle": "two" }'],
    ["an array", '["angle"]'],
  ])(
    "refuses to write over %s, leaving every destination untouched",
    async (_case, content) => {
      const root = createFileTree(
        {
          ...SOURCE,
          ...CONFIGURATION,
          "glossary.json": content,
          "README.md": "# Fixture\n",
        },
        FIXTURE_OPTIONS,
      );

      const result = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--write",
      ]);

      expect(result.exitCode).toBe(1);
      expect(result.standardError).toContain(path.join(root, "glossary.json"));
      expect(readFileSync(path.join(root, "glossary.json"), "utf8")).toBe(
        content,
      );
      expect(readFileSync(path.join(root, "README.md"), "utf8")).toBe(
        "# Fixture\n",
      );
    },
    SPAWN_TIMEOUT,
  );

  it(
    "refuses a check against a glossary it cannot parse",
    async () => {
      const root = createFileTree(
        {
          ...SOURCE,
          ...CONFIGURATION,
          "glossary.json": "not json",
        },
        FIXTURE_OPTIONS,
      );

      const result = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--check",
      ]);

      expect(result.exitCode).toBe(1);
      expect(existsSync(path.join(root, "README.md"))).toBe(false);
    },
    SPAWN_TIMEOUT,
  );

  it(
    "prints flat json to standard output when --format json asks, honoring --exclude-paths",
    async () => {
      const root = createFileTree(
        { ...SOURCE, ...MINIMAL_CONFIGURATION },
        FIXTURE_OPTIONS,
      );

      const result = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--format",
        "json",
        "--exclude-paths",
        "tsconfig.json",
        "--exclude-paths",
        "coinagerie.config.ts",
      ]);

      expect(result.exitCode).toBe(0);
      expect(JSON.parse(result.standardOutput)).toStrictEqual(
        Object.fromEntries(JSON_WORDS.map((word) => [word, ""])),
      );
      expect(existsSync(path.join(root, "glossary.json"))).toBe(false);
    },
    SPAWN_TIMEOUT,
  );

  it(
    "lets --output-json and --output-markdown stand in for a configuration, and --include narrow the scan",
    async () => {
      const root = createFileTree(
        {
          ...SOURCE,
          ...MINIMAL_CONFIGURATION,
          "other.ts": "const strayName = 1;\n",
        },
        FIXTURE_OPTIONS,
      );
      const flags = [
        "--include",
        "src/**",
        "--output-json",
        "words.json",
        "--output-markdown",
        "WORDS.md",
      ];

      const written = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        ...flags,
        "--write",
      ]);
      const checked = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        ...flags,
        "--check",
      ]);

      expect(written.exitCode).toBe(0);
      expect(checked.exitCode).toBe(0);
      expect(
        JSON.parse(readFileSync(path.join(root, "words.json"), "utf8")),
      ).toStrictEqual(Object.fromEntries(JSON_WORDS.map((word) => [word, ""])));
      expect(readFileSync(path.join(root, "WORDS.md"), "utf8")).toContain(
        "- **angle**:",
      );
    },
    SPAWN_TIMEOUT * 3,
  );

  it(
    "writes only the destinations a flag names, leaving the configured ones alone",
    async () => {
      const root = createFileTree(
        {
          ...SOURCE,
          ...CONFIGURATION,
          "README.md": "# Fixture\n",
        },
        FIXTURE_OPTIONS,
      );

      const result = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--output-json",
        "only.json",
        "--write",
      ]);

      expect(result.exitCode).toBe(0);
      expect(existsSync(path.join(root, "only.json"))).toBe(true);
      expect(existsSync(path.join(root, "glossary.json"))).toBe(false);
      expect(readFileSync(path.join(root, "README.md"), "utf8")).toBe(
        "# Fixture\n",
      );
    },
    SPAWN_TIMEOUT,
  );

  it(
    "sets the markdown description from --description",
    async () => {
      const root = createFileTree(
        { ...SOURCE, ...MINIMAL_CONFIGURATION },
        FIXTURE_OPTIONS,
      );

      const result = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        "--output-markdown",
        "WORDS.md",
        "--description",
        "Regenerated by coinagerie.",
        "--write",
      ]);

      expect(result.exitCode).toBe(0);
      expect(readFileSync(path.join(root, "WORDS.md"), "utf8")).toContain(
        "## 🪙 Coinagerie\n\nRegenerated by coinagerie.\n\n- **angle**:",
      );
    },
    SPAWN_TIMEOUT,
  );

  it.each([
    ["an unknown --format", ["--format", "yaml"]],
    ["an empty --output-json", ["--output-json", "", "--write"]],
    [
      "a --description holding a list item",
      ["--output-markdown", "W.md", "--description", "- item", "--write"],
    ],
  ])(
    "refuses %s",
    async (_case, args) => {
      const root = createFileTree(
        { ...SOURCE, ...MINIMAL_CONFIGURATION },
        FIXTURE_OPTIONS,
      );

      const result = await run(root, [
        "measure",
        "--config",
        "coinagerie.config.ts",
        ...args,
      ]);

      expect(result.exitCode).toBe(1);
      expect(existsSync(path.join(root, "W.md"))).toBe(false);
    },
    SPAWN_TIMEOUT,
  );
});
