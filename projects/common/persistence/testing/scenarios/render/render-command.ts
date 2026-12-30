import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";

import { RenderMermaidFlowchartService } from "../../../src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "../../../src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service";
import { RenderMermaidService } from "../../../src/modules/render/modules/render-mermaid/render-mermaid.service";
import { runCliCommandLine } from "../../command-line-runner";
import { INTEGRATION_TEST_TIMEOUT_MILLISECONDS } from "../../fixtures/fixture-persistence";
import { useFixtureDatabase } from "../../mocks";

import type { GraphModel } from "../../../src/modules/render/modules/render-mermaid/render-mermaid.types";
import type { CommandLineResult } from "../../command-line-runner";
import type { FixtureDatabase } from "../../fixtures/fixture-persistence";

/** The way a diagram's flowchart runs. */
type Direction = "LR" | "TB";

/** What the graph commands' shared scenarios need to know of one. */
interface GraphCommandScenario {
  /** The diagram the entity file's rows draw. */
  readonly diagram: string;

  readonly direction: Direction;

  /** The glob of the entity file drawn. */
  readonly entities: string;

  /** What a dry run says it plans to draw. */
  readonly planned: string;

  readonly runRender: RunRender;
  readonly source: FixtureDatabase;
}

/** Runs a render command with `argv`, on the fixture database by default. */
type RunRender = (
  argv: readonly string[],
  sourceUri?: string,
) => Promise<CommandLineResult>;

/** Each class's style, in the order a diagram lists them. */
const CLASS_STYLES = [
  "classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px",
  "classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px",
  "classDef truncation fill:#f5f5f5,stroke:#9e9e9e,stroke-dasharray:5 5",
];

const mermaid = new RenderMermaidService(
  new RenderMermaidFlowchartService(),
  new RenderMermaidSectionsService(),
);

/**
 * The scenarios `render-graph-data` and `render-directed-acyclic-graph-data`
 * share: writing files, and keeping a connection's password to themselves.
 */
export function describeGraphCommand({
  diagram,
  direction,
  entities,
  planned,
  runRender,
  source,
}: GraphCommandScenario): void {
  describe("as every graph command does", () => {
    describe("output files", () => {
      it(
        "writes the Markdown diagram and the JSON graph, with nothing on stdout",
        async () => {
          const directory = createTemporaryDirectory("render-output");
          const markdown = path.join(directory, "reports", "graph.md");
          const json = path.join(directory, "graph.json");

          const result = await runRender([
            "--entities",
            entities,
            "--output-markdown",
            markdown,
            "--output-json",
            json,
          ]);

          expect(result.exitCode).toBe(0);
          expect(result.stdout).toBe("");
          expect(fs.readFileSync(markdown, "utf8")).toBe(
            `\`\`\`mermaid\n${diagram}\`\`\`\n`,
          );
          expect(readModel(json).directed).toBe(true);
          expect(drawModel(json, direction)).toBe(diagram);
        },
        INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
      );

      it(
        "refuses an existing file without --overwrite, leaving it unchanged",
        async () => {
          const file = path.join(
            createTemporaryDirectory("render-output"),
            "graph.md",
          );
          fs.writeFileSync(file, "keep me");

          const result = await runRender([
            "--entities",
            entities,
            "--output-markdown",
            file,
          ]);

          expect(result.exitCode).toBe(1);
          expect(fs.readFileSync(file, "utf8")).toBe("keep me");
        },
        INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
      );

      it(
        "replaces an existing file with --overwrite",
        async () => {
          const file = path.join(
            createTemporaryDirectory("render-output"),
            "graph.md",
          );
          fs.writeFileSync(file, "replace me");

          const result = await runRender([
            "--entities",
            entities,
            "--output-markdown",
            file,
            "--overwrite",
          ]);

          expect(result.exitCode).toBe(0);
          expect(fs.readFileSync(file, "utf8")).toContain("```mermaid");
        },
        INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
      );
    });

    describe("credentials", () => {
      it(
        "never shows the password in a failed connection's output",
        async () => {
          const wrongPassword = "wrong-graph-fixture-password-8d21";
          const sourceUri = new URL(source.uri);
          sourceUri.password = wrongPassword;

          const result = await runRender(
            ["--entities", entities],
            sourceUri.href,
          );

          expect(result.exitCode).toBe(1);
          expect(result.stderr).not.toContain(wrongPassword);
          expect(result.logs.join("\n")).not.toContain(wrongPassword);
          expect(result.stdout).not.toContain(wrongPassword);
        },
        INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
      );

      it(
        "plans with --dry-run without connecting, never naming the password",
        async () => {
          const secret = "graph-dry-run-fixture-secret-e9a3";
          const unreachable = `postgresql://fixture_user:${secret}@127.0.0.1:1/fixture_db`;

          const result = await runRender(
            ["--entities", entities, "--dry-run"],
            unreachable,
          );

          expect(result.exitCode).toBe(0);
          expect(result.stdout).toBe("");
          expect(result.logs.join("\n")).toContain(planned);
          expect(result.logs.join("\n")).toContain(path.basename(entities));
          expect(result.logs.join("\n")).not.toContain(secret);
        },
        INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
      );
    });
  });
}

/** Draws the graph model a run wrote to `file`, as stdout would hold it. */
export function drawModel(file: string, direction: Direction): string {
  const { diagram } = mermaid.renderGraphMermaid(readModel(file), {
    direction,
  });
  return `${diagram}\n`;
}

/** Writes the diagrams expected of a flowchart that runs in `direction`. */
export function expectedDiagrams(direction: Direction): {
  /**
   * The diagram of `lines` as stdout holds it: indented under its header and
   * the styles of the classes the lines use.
   */
  readonly drawnDiagram: (lines: readonly string[]) => string;

  /** A `subgraph` block: its numbered id, title, direction and lines. */
  readonly subgraph: (
    index: number,
    title: string,
    lines: readonly string[],
  ) => string[];
} {
  return {
    drawnDiagram: (lines) => {
      const styles = CLASS_STYLES.filter((style) =>
        lines.some(
          (line) =>
            line.startsWith("class ") &&
            line.endsWith(` ${style.split(" ", 2)[1] ?? ""}`),
        ),
      );
      return [
        `flowchart ${direction}`,
        ...[...styles, ...lines].map((line) => `    ${line}`),
        "",
      ].join("\n");
    },
    subgraph: (index, title, lines) => [
      `subgraph nb${index}["${title}"]`,
      `    direction ${direction}`,
      ...lines.map((line) => `    ${line}`),
      "end",
    ],
  };
}

/** Reads a file the run wrote, as the graph model it holds. */
export function readModel(file: string): GraphModel {
  return JSON.parse(fs.readFileSync(file, "utf8")) as GraphModel;
}

/**
 * Runs `command` through the real command line against a fixture database
 * holding `seed`, resolving unqualified names in the `fixture` schema.
 */
export function useRenderCommand(
  command: string,
  seed: readonly string[],
  ...options: readonly string[]
): { readonly runRender: RunRender; readonly source: FixtureDatabase } {
  const source = useFixtureDatabase(seed);

  return {
    runRender: async (argv, sourceUri = source.uri) =>
      runCliCommandLine({
        argv: [
          command,
          "--source-uri",
          sourceUri,
          "--schema",
          "fixture",
          ...options,
          ...argv,
        ],
      }),
    source,
  };
}
