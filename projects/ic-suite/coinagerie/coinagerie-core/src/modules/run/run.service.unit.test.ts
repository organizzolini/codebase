import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import {
  DeliveryModule,
  DeliveryService,
  JsonModule,
  MarkdownModule,
  ReconciliationModule,
} from "@coinagerie/output";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createFileTree, useWorkingDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VocabularyService } from "../vocabulary/vocabulary.service";

import { MeasurementModule } from "./modules/measurement/measurement.module";
import { RunService } from "./run.service";

import type { MeasureOptions, MeasureResult } from "./run.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** The real layers the run composes. */
const DEPENDENCIES = {
  imports: [
    ReconciliationModule,
    DeliveryModule,
    JsonModule,
    MarkdownModule,
    MeasurementModule,
  ],
} satisfies TestingModuleOptions;

const CONFIGURATION = {
  "coinagerie.config.ts": [
    "export default {",
    '  exclude: { paths: ["coinagerie.config.ts", "tsconfig.json"] },',
    '  outputs: [{ path: "GLOSSARY.md", type: "markdown" }],',
    "};",
    "",
  ].join("\n"),
};
const START_ANCHOR = "<!-- coinagerie:start -->";
const SOURCE = { "main.ts": "const answerValue = 1;\n" };
const EMPTY_CONFIGURATION = { "coinagerie.config.ts": "export default {};\n" };

/** The entries a run reported as failures. */
function errorsOf(result: MeasureResult): MeasureResult["entries"] {
  return result.entries.filter(({ level }) => level === "error");
}

/** The reason each failure gave, in order. */
function reasonsOf(result: MeasureResult): unknown[] {
  return errorsOf(result).map(({ context }) => context?.["reason"]);
}

describe(RunService, () => {
  let service: RunService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      RunService,
      DEPENDENCIES,
    ));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Measures one directory in-process with a repository fixture as its working directory. */
  async function runIn(
    files: Record<string, string>,
    options: MeasureOptions,
  ): Promise<{ fixture: string; result: MeasureResult }> {
    const fixture = createFileTree(files, { git: true, label: "measure" });
    useWorkingDirectory(fixture);
    const result = await service.measureDirectory(
      { config: "coinagerie.config.ts", ...options },
      fixture,
    );
    return { fixture, result };
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RunService, DEPENDENCIES);

    expect(instance).toBeInstanceOf(RunService);
  });

  it("checks, printing nothing, when no flag asks for anything else", async () => {
    const { result } = await runIn({ ...CONFIGURATION, ...SOURCE }, {});

    expect(result.failed).toBe(true);
    expect(result.printed).toBeUndefined();
    expect(result.entries.at(0)?.message).toContain("out of step");
  });

  it("prints the glossary block when --format markdown asks", async () => {
    const { result } = await runIn(
      { ...CONFIGURATION, ...SOURCE },
      { format: "markdown" },
    );

    expect(result.printed).toContain(
      "- **answer**:\n- **main**:\n- **value**:",
    );
    expect(result.failed).toBe(false);
  });

  it("prints the glossary as flat json when --format json asks", async () => {
    const { result } = await runIn(
      { ...CONFIGURATION, ...SOURCE },
      { format: "json" },
    );
    const printed = result.printed ?? "";

    expect(printed.startsWith('{\n  "answer": "",\n  "main": "",')).toBe(true);
    expect(printed.endsWith("\n}\n")).toBe(true);
    expect(printed).not.toContain(START_ANCHOR);
  });

  it("lets flags name the destinations the file does not", async () => {
    const { fixture } = await runIn(
      { ...EMPTY_CONFIGURATION, ...SOURCE },
      {
        outputJson: "words.json",
        outputMarkdown: "WORDS.md",
        write: true,
      },
    );

    expect(
      JSON.parse(readFileSync(path.join(fixture, "words.json"), "utf8")),
    ).toMatchObject({
      answer: "",
      main: "",
      value: "",
    });
    expect(readFileSync(path.join(fixture, "WORDS.md"), "utf8")).toContain(
      "- **answer**:",
    );
  });

  it("lets flags narrow the scan the file configured", async () => {
    const { fixture } = await runIn(
      { ...CONFIGURATION, ...SOURCE, "other.ts": "const strayName = 1;\n" },
      { include: ["main.ts"], write: true },
    );

    expect(
      readFileSync(path.join(fixture, "GLOSSARY.md"), "utf8"),
    ).not.toContain("stray");
  });

  it("writes every destination, then checks clean", async () => {
    const { fixture } = await runIn(
      { ...CONFIGURATION, ...SOURCE },
      { write: true },
    );

    expect(readFileSync(path.join(fixture, "GLOSSARY.md"), "utf8")).toContain(
      "- **answer**:\n- **main**:\n- **value**:",
    );

    const checked = await service.measureDirectory(
      { check: true, config: "coinagerie.config.ts" },
      fixture,
    );

    expect(checked.failed).toBe(false);
  });

  it.each<[string, Record<string, string>, MeasureOptions]>([
    [
      "a check against a glossary that is missing words",
      CONFIGURATION,
      { check: true },
    ],
    ["both --check and --write", CONFIGURATION, { check: true, write: true }],
    [
      "a check with no destination configured",
      EMPTY_CONFIGURATION,
      { check: true },
    ],
    ["a format it does not know", EMPTY_CONFIGURATION, { format: "yaml" }],
    [
      "a flag the configuration refuses",
      EMPTY_CONFIGURATION,
      { outputJson: "" },
    ],
    [
      "a configuration file that is not there",
      {},
      { check: true, config: "missing.config.ts" },
    ],
    [
      "a configuration file that is not there, though one is in the working directory",
      EMPTY_CONFIGURATION,
      { check: true, config: "configuration/coinagerie.config.ts" },
    ],
    [
      "a glossary it cannot parse",
      {
        ...CONFIGURATION,
        "GLOSSARY.md":
          "<!-- coinagerie:start -->\n- **main**:\nstray\n<!-- coinagerie:end -->\n",
      },
      { write: true },
    ],
  ])("fails %s", async (_case, files, options) => {
    const { result } = await runIn({ ...files, ...SOURCE }, options);

    expect(result.failed).toBe(true);
    expect(errorsOf(result)).toHaveLength(result.entries.length);
    expect(result.entries.at(0)?.message).toContain("🪙");
  });

  it.each([
    ["--check", { check: true, format: "json" }],
    ["--write", { format: "json", write: true }],
  ])("refuses --format beside %s", async (_flag, options) => {
    const { result } = await runIn({ ...CONFIGURATION, ...SOURCE }, options);

    expect(reasonsOf(result)).toStrictEqual([
      "--format prints the words, so it cannot be combined with --check or --write",
    ]);
  });

  it("refuses to run without --config, never looking for a file", async () => {
    const fixture = createFileTree(
      { ...CONFIGURATION, ...SOURCE },
      { git: true, label: "measure" },
    );

    const result = await service.measureDirectory({ write: true }, fixture);

    expect(result).toMatchObject({ failed: true, printed: undefined });
    expect(existsSync(path.join(fixture, "GLOSSARY.md"))).toBe(false);
    expect(reasonsOf(result)).toStrictEqual([
      expect.stringContaining("--config is required"),
    ]);
  });

  it("returns a destination the filesystem refuses as a failed entry", async () => {
    const { result } = await runIn(
      {
        ...SOURCE,
        "coinagerie.config.ts":
          'export default { outputs: [{ path: "folder", type: "markdown" }] };\n',
        "folder/inside.md": "",
      },
      { check: true },
    );

    expect(result.failed).toBe(true);
    expect(reasonsOf(result)).toStrictEqual([
      expect.stringContaining("EISDIR"),
    ]);
  });

  it("returns a configuration with a syntax error as a failed entry", async () => {
    const { fixture, result } = await runIn(
      { ...SOURCE, "coinagerie.config.ts": "export default {" },
      { check: true },
    );

    expect(result.failed).toBe(true);
    expect(reasonsOf(result)).toStrictEqual([
      expect.stringContaining(path.join(fixture, "coinagerie.config.ts")),
    ]);
  });

  it("lets a failure that is not a configuration fault escape while collecting", async () => {
    vi.spyOn(VocabularyService.prototype, "collect").mockRejectedValue(
      new Error("disk gone"),
    );

    await expect(
      runIn({ ...EMPTY_CONFIGURATION, ...SOURCE }, {}),
    ).rejects.toThrow("disk gone");
  });

  it.each([
    [
      "an exclude.words that throws",
      "exclude: { paths: [], words: () => { throw new Error('unreadable'); } }",
    ],
    ["a fold that returns nothing useful", "fold: () => ''"],
  ])(
    "aborts on %s, naming the configuration file and writing nothing",
    async (_case, field) => {
      const { fixture, result } = await runIn(
        {
          ...SOURCE,
          "coinagerie.config.ts": [
            "export default {",
            `  ${field},`,
            '  outputs: [{ path: "GLOSSARY.md", type: "markdown" }],',
            "};",
            "",
          ].join("\n"),
        },
        { write: true },
      );

      expect(result.failed).toBe(true);
      expect(reasonsOf(result)).toStrictEqual([
        expect.stringContaining(path.join(fixture, "coinagerie.config.ts")),
      ]);
      expect(existsSync(path.join(fixture, "GLOSSARY.md"))).toBe(false);
    },
  );

  it("reports a passing check as one info entry", async () => {
    const { fixture } = await runIn(
      { ...CONFIGURATION, ...SOURCE },
      { write: true },
    );

    const checked = await service.measureDirectory(
      { check: true, config: "coinagerie.config.ts" },
      fixture,
    );

    expect(checked.entries).toStrictEqual([
      {
        context: undefined,
        level: "info",
        message: "✅ Found every glossary in step with the code",
      },
    ]);
  });

  it("names each glossary out of step with the code, with its words", async () => {
    const { fixture, result } = await runIn(
      { ...CONFIGURATION, ...SOURCE },
      { check: true },
    );

    expect(result.entries).toStrictEqual([
      {
        context: {
          missing: ["answer", "main", "value"],
          path: path.join(fixture, "GLOSSARY.md"),
          stale: [],
        },
        level: "error",
        message: "🪙 Found a glossary out of step with the code",
      },
    ]);
  });

  it("names only the glossaries a write changed", async () => {
    const { fixture, result } = await runIn(
      { ...CONFIGURATION, ...SOURCE },
      { write: true },
    );
    const again = await service.measureDirectory(
      { config: "coinagerie.config.ts", write: true },
      fixture,
    );

    expect(result.entries).toStrictEqual([
      {
        context: {
          added: ["answer", "main", "value"],
          deleted: [],
          path: path.join(fixture, "GLOSSARY.md"),
        },
        level: "info",
        message: "🪙 Wrote the glossary",
      },
    ]);
    expect(again.entries).toStrictEqual([]);
  });

  it("names the configuration when a check has no destination", async () => {
    const { fixture, result } = await runIn(
      { ...EMPTY_CONFIGURATION, ...SOURCE },
      { check: true },
    );

    expect(result.entries).toStrictEqual([
      {
        context: {
          configurationPath: path.join(fixture, "coinagerie.config.ts"),
        },
        level: "error",
        message: "🪙 Found no glossary destination to check",
      },
    ]);
  });

  it("answers several directories with the verdicts the host prints as JSON", async () => {
    expect.hasAssertions();

    const root = createFileTree(
      {
        "a/coinagerie.config.ts": CONFIGURATION["coinagerie.config.ts"],
        "a/main.ts": SOURCE["main.ts"],
        "b/coinagerie.config.ts": EMPTY_CONFIGURATION["coinagerie.config.ts"],
        "b/main.ts": SOURCE["main.ts"],
      },
      { git: true, label: "measure" },
    );
    const base = {
      directories: ["a", "b"],
      projectConfigurationPath: "coinagerie.config.ts",
      workspaceRoot: root,
    };

    const checked = await service.measureDirectories({
      ...base,
      mode: "check",
    });
    const written = await service.measureDirectories({
      ...base,
      mode: "write",
    });
    const rewritten = await service.measureDirectories({
      ...base,
      mode: "write",
    });

    expect(JSON.stringify(checked)).toBe(
      JSON.stringify([
        {
          directory: "a",
          ok: false,
          report:
            "🪙 Found a glossary out of step with the code: a/GLOSSARY.md\n  missing: answer, main, value\n  stale: ",
        },
        {
          directory: "b",
          ok: false,
          report:
            "🪙 Found no glossary destination to check: b/coinagerie.config.ts",
        },
      ]),
    );
    expect(written).toStrictEqual([
      {
        directory: "a",
        ok: true,
        report: "🪙 Wrote the glossary: a/GLOSSARY.md",
      },
      {
        directory: "b",
        ok: false,
        report:
          "🪙 Found no glossary destination to write: b/coinagerie.config.ts",
      },
    ]);
    expect(rewritten.map(({ report }) => report)).toStrictEqual([
      "",
      "🪙 Found no glossary destination to write: b/coinagerie.config.ts",
    ]);
  });

  it("loads each project's configuration from its own directory", async () => {
    expect.hasAssertions();

    const root = createFileTree(
      {
        "a/coinagerie.config.ts": CONFIGURATION["coinagerie.config.ts"],
        "a/GLOSSARY.md":
          "<!-- coinagerie:start -->\n- **answer**:\n- **main**:\n- **old**:\n<!-- coinagerie:end -->\n",
        "a/main.ts": SOURCE["main.ts"],
      },
      { git: true, label: "measure" },
    );

    const verdicts = await service.measureDirectories({
      directories: [path.join(root, "a")],
      mode: "check",
      projectConfigurationPath: "coinagerie.config.ts",
      workspaceRoot: root,
    });

    expect(verdicts).toStrictEqual([
      {
        directory: path.join(root, "a"),
        ok: false,
        report:
          "🪙 Found a glossary out of step with the code: a/GLOSSARY.md\n  missing: value\n  stale: old",
      },
    ]);
  });

  it.each([
    [
      "collecting the words",
      () =>
        vi
          .spyOn(VocabularyService.prototype, "collect")
          .mockRejectedValue(new Error("boom")),
      "boom",
    ],
    [
      "checking a glossary",
      () =>
        vi.spyOn(DeliveryService.prototype, "check").mockImplementation(() => {
          throw new Error("boom");
        }),
      "boom",
    ],
    [
      "a fault that is not an error",
      () =>
        vi
          .spyOn(VocabularyService.prototype, "collect")
          .mockRejectedValue("plain"),
      "plain",
    ],
  ])(
    "fails one project, not the run, when %s throws",
    async (_case, breakIt, reason) => {
      expect.hasAssertions();

      const root = createFileTree(
        {
          "a/coinagerie.config.ts": CONFIGURATION["coinagerie.config.ts"],
          "a/main.ts": SOURCE["main.ts"],
        },
        { git: true, label: "measure" },
      );
      breakIt();

      const verdicts = await service.measureDirectories({
        directories: ["a", "a"],
        mode: "check",
        projectConfigurationPath: "coinagerie.config.ts",
        workspaceRoot: root,
      });

      expect(verdicts.map(({ ok }) => ok)).toStrictEqual([false, false]);
      expect(verdicts.at(0)?.report).toBe(`🪙 Could not check a: ${reason}`);
    },
  );

  it.each([
    [
      "a configuration with a syntax error",
      { "coinagerie.config.ts": "export default {" },
    ],
    [
      "an exclude.words that throws",
      {
        "coinagerie.config.ts":
          "export default { exclude: { paths: [], words: () => { throw new Error('unreadable'); } }, outputs: [{ path: 'GLOSSARY.md', type: 'markdown' }] };\n",
      },
    ],
    [
      "a malformed glossary",
      {
        ...CONFIGURATION,
        "GLOSSARY.md":
          "<!-- coinagerie:start -->\n- **main**:\nstray\n<!-- coinagerie:end -->\n",
      },
    ],
    [
      "a directory as the destination",
      {
        "coinagerie.config.ts":
          'export default { outputs: [{ path: "folder", type: "markdown" }] };\n',
        "folder/inside.md": "",
      },
    ],
  ])("fails the project, not the run, on %s", async (_case, files) => {
    expect.hasAssertions();

    const root = createFileTree(
      Object.fromEntries(
        Object.entries({ ...files, ...SOURCE }).map(([name, content]) => [
          `p/${name}`,
          content,
        ]),
      ),
      { git: true, label: "measure" },
    );

    const [verdict] = await service.measureDirectories({
      directories: ["p"],
      mode: "write",
      projectConfigurationPath: "coinagerie.config.ts",
      workspaceRoot: root,
    });

    expect(verdict?.ok).toBe(false);
    expect(verdict?.report).toMatch(/^🪙 Could not write p: /u);
  });

  it("fails a project whose configuration is missing, naming the directory", async () => {
    expect.hasAssertions();

    const root = createFileTree(
      { "p/main.ts": SOURCE["main.ts"] },
      { git: true, label: "measure" },
    );

    const [verdict] = await service.measureDirectories({
      directories: ["p"],
      mode: "write",
      projectConfigurationPath: "missing.config.ts",
      workspaceRoot: root,
    });

    expect(verdict?.ok).toBe(false);
    expect(verdict?.report).toMatch(
      /^🪙 Could not write p: .*missing\.config\.ts/u,
    );
  });

  it("judges each directory in turn, naming each verdict by the directory asked for", async () => {
    expect.hasAssertions();

    const root = createFileTree(
      {
        ...Object.fromEntries(
          Object.entries({ ...CONFIGURATION, ...SOURCE }).map(
            ([name, content]) => [`a/${name}`, content],
          ),
        ),
        ...Object.fromEntries(
          Object.entries({ ...EMPTY_CONFIGURATION, ...SOURCE }).map(
            ([name, content]) => [`b/${name}`, content],
          ),
        ),
      },
      { git: true, label: "measure" },
    );

    const verdicts = await service.measureDirectories({
      directories: ["a", "b"],
      mode: "check",
      projectConfigurationPath: "coinagerie.config.ts",
      workspaceRoot: root,
    });

    expect(verdicts.map(({ directory, ok }) => [directory, ok])).toStrictEqual([
      ["a", false],
      ["b", false],
    ]);
    expect(verdicts.at(0)?.report).toContain("missing:");
    expect(verdicts.at(1)?.report).toContain("Found no glossary destination");
  });

  it("writes each directory when asked to, then judges it clean", async () => {
    expect.hasAssertions();

    const root = createFileTree(
      {
        "a/coinagerie.config.ts": CONFIGURATION["coinagerie.config.ts"],
        "a/main.ts": SOURCE["main.ts"],
      },
      { git: true, label: "measure" },
    );
    const base = {
      directories: ["a"],
      projectConfigurationPath: "coinagerie.config.ts",
      workspaceRoot: root,
    };

    const written = await service.measureDirectories({
      ...base,
      mode: "write",
    });
    const checked = await service.measureDirectories({
      ...base,
      mode: "check",
    });

    expect(written.map(({ ok }) => ok)).toStrictEqual([true]);
    expect(checked).toStrictEqual([{ directory: "a", ok: true, report: "" }]);
  });
});
