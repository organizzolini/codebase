import fs from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AnchorNotFoundError } from "../anchors/anchors.constants";
import { AnchorsService } from "../anchors/anchors.service";

import { DeliveryService } from "./delivery.service";

import type {
  DeliverGraphOutputArguments,
  DeliveryDestinations,
} from "./delivery.types";
import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { ProjectRunResult } from "@codependix/interface";
import type * as NodeFileSystem from "node:fs";

// `node:fs` is a spying mock: each function runs for real unless a test stages a result.
vi.mock("node:fs", async (importOriginal) => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem(await importOriginal<typeof NodeFileSystem>());
});

/** A destination that exports JSON only. */
function toJson(exportPath: string): DeliveryDestinations {
  return { json: { path: exportPath }, markdown: undefined, target: "json" };
}

/** A destination that exports markdown only, whole or into an anchor. */
function toMarkdown(exportPath: string, anchor?: string): DeliveryDestinations {
  return {
    json: undefined,
    markdown: { anchor, path: exportPath },
    target: "markdown",
  };
}

describe(DeliveryService, () => {
  let service: DeliveryService;
  let projectRoot: string;

  /** Delivers the `logger` project's graph, with nothing to write unless the test says so. */
  function deliver(
    overrides: Partial<DeliverGraphOutputArguments> &
      Pick<DeliverGraphOutputArguments, "mode" | "resolvedOutput">,
  ): ProjectRunResult {
    return service.deliverGraphOutput({
      jsonContent: undefined,
      markdownContent: undefined,
      markdownSection: undefined,
      project: { absoluteRoot: projectRoot, name: "logger" },
      ...overrides,
    });
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(DeliveryService, {
      providers: [AnchorsService],
    }));
  });

  beforeEach(() => {
    projectRoot = createTemporaryDirectory("codependix-delivery");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DeliveryService, {
      providers: [AnchorsService],
    });

    expect(instance).toBeInstanceOf(DeliveryService);
  });

  describe("renderJson", () => {
    it("renders a value as indented JSON with a trailing newline", () => {
      expect(service.renderJson({ name: "logger" })).toBe(
        '{\n  "name": "logger"\n}\n',
      );
    });
  });

  describe("deliverGraphOutput", () => {
    it("writes a project's JSON export", async () => {
      const result = deliver({
        jsonContent: '{"name":"logger"}\n',
        mode: "write",
        resolvedOutput: toJson("logger.json"),
      });

      expect(result).toStrictEqual({
        isCurrent: true,
        projectName: "logger",
        staleExports: [],
        stalePaths: [],
      });
      await expect(
        readFile(path.join(projectRoot, "logger.json"), "utf8"),
      ).resolves.toBe('{"name":"logger"}\n');
    });

    it("reports a missing JSON export as stale in check mode", () => {
      const result = deliver({
        jsonContent: '{"name":"logger"}\n',
        mode: "check",
        resolvedOutput: toJson("logger.json"),
      });

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "logger",
        staleExports: [
          { anchor: undefined, difference: "graph", path: "logger.json" },
        ],
        stalePaths: ["logger.json"],
      });
    });

    it("writes a standalone markdown export", async () => {
      deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        mode: "write",
        resolvedOutput: toMarkdown("docs/graph.md"),
      });

      await expect(
        readFile(path.join(projectRoot, "docs/graph.md"), "utf8"),
      ).resolves.toBe("```mermaid\ngraph LR\n```\n");
    });

    it("splices a diagram into an existing anchor block", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        [
          "# logger",
          '<!-- codependix:start name="nx" -->',
          "stale",
          '<!-- codependix:end name="nx" -->',
        ].join("\n"),
        "utf8",
      );

      const result = deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        mode: "write",
        resolvedOutput: toMarkdown("README.md", "nx"),
      });

      expect(result.isCurrent).toBe(true);

      const written = await readFile(readmePath, "utf8");

      expect(written).toContain("```mermaid\ngraph LR\n```");
      expect(written).not.toContain("stale");
    });

    it("rewrites an anchor block through the descriptor it read, never by path", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        [
          '<!-- codependix:start name="nx" -->',
          "stale",
          '<!-- codependix:end name="nx" -->',
        ].join("\n"),
        "utf8",
      );
      vi.mocked(fs.writeFileSync).mockClear();

      deliver({
        markdownContent: "fresh",
        mode: "write",
        resolvedOutput: {
          json: undefined,
          markdown: { anchor: "nx", path: "README.md" },
          target: "markdown",
        },
      });

      expect(fs.writeFileSync).not.toHaveBeenCalledWith(
        readmePath,
        expect.anything(),
        expect.anything(),
      );
      await expect(readFile(readmePath, "utf8")).resolves.toContain("fresh");
    });

    it("checks an anchor destination without writing anything", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        [
          '<!-- codependix:start name="nx" -->',
          "stale",
          '<!-- codependix:end name="nx" -->',
        ].join("\n"),
        "utf8",
      );

      const result = deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        mode: "check",
        resolvedOutput: toMarkdown("README.md", "nx"),
      });

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "logger",
        staleExports: [
          { anchor: "nx", difference: "graph", path: "README.md" },
        ],
        stalePaths: ["README.md"],
      });
      await expect(readFile(readmePath, "utf8")).resolves.toContain("stale");
    });

    it("does not rewrite the file when the anchor already holds the fresh content", async () => {
      const readmePath = path.join(projectRoot, "README.md");
      const fileContent = [
        "# logger",
        '<!-- codependix:start name="nx" -->',
        "```mermaid\ngraph LR\n```",
        '<!-- codependix:end name="nx" -->',
      ].join("\n");

      await writeFile(readmePath, fileContent, "utf8");

      const result = deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        mode: "write",
        resolvedOutput: toMarkdown("README.md", "nx"),
      });

      expect(result.isCurrent).toBe(true);
      await expect(readFile(readmePath, "utf8")).resolves.toBe(fileContent);
    });

    it("skips a markdown destination when no content was rendered for it", () => {
      const result = deliver({
        mode: "write",
        resolvedOutput: toMarkdown("graph.md"),
      });

      expect(result).toStrictEqual({
        isCurrent: true,
        projectName: "logger",
        staleExports: [],
        stalePaths: [],
      });
    });

    it("creates the file when an anchor destination names one that does not exist and a markdownSection was given", async () => {
      deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        markdownSection: {
          introLine: "Dependency graphs exported by codependix.",
          subheading: "Nx Neighborhood",
        },
        mode: "write",
        resolvedOutput: toMarkdown("codependix.md", "nx"),
      });

      const written = await readFile(
        path.join(projectRoot, "codependix.md"),
        "utf8",
      );

      expect(written).toContain("graph LR");
    });

    it("throws when an anchor destination names a file that does not exist", () => {
      expect(() =>
        deliver({
          markdownContent: "```mermaid\ngraph LR\n```",
          mode: "write",
          resolvedOutput: toMarkdown("README.md", "nx"),
        }),
      ).toThrow(AnchorNotFoundError);
    });

    it("rethrows an open failure other than a missing file", () => {
      fs.mkdirSync(path.join(projectRoot, "codependix.md"));
      expect(() =>
        deliver({
          markdownContent: "```mermaid\ngraph LR\n```",
          markdownSection: {
            introLine: "Dependency graphs exported by codependix.",
            subheading: "Nx Neighborhood",
          },
          mode: "write",
          resolvedOutput: toMarkdown("codependix.md", "nx"),
        }),
      ).toThrow(expect.objectContaining({ code: "EISDIR" }));
    });

    it("throws when an anchor destination names a file with no such anchor and no markdownSection was given", async () => {
      await writeFile(path.join(projectRoot, "README.md"), "# empty", "utf8");

      expect(() =>
        deliver({
          markdownContent: "```mermaid\ngraph LR\n```",
          mode: "write",
          resolvedOutput: toMarkdown("README.md", "nx"),
        }),
      ).toThrow(AnchorNotFoundError);
    });

    it("auto-creates a missing anchor's Codependix section when writing", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        "# logger\n\nSome existing content.\n",
        "utf8",
      );

      const result = deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        markdownSection: {
          introLine: "Dependency graphs exported by codependix.",
          subheading: "Nx Neighborhood",
        },
        mode: "write",
        resolvedOutput: toMarkdown("README.md", "codependix-nx-projects"),
      });

      expect(result.isCurrent).toBe(true);

      const written = await readFile(readmePath, "utf8");

      expect(written).toContain("## 🕸️ Codependix");
      expect(written).toContain("### Nx Neighborhood");
      expect(written).toContain(
        '<!-- codependix:start name="codependix-nx-projects" -->\n```mermaid\ngraph LR\n```\n<!-- codependix:end name="codependix-nx-projects" -->',
      );
    });

    it("inserts a new subheading under an existing Codependix section when writing", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        [
          "# logger",
          "",
          "## 🕸️ Codependix",
          "",
          "Dependency graphs exported by codependix.",
          "",
          "### Nx Neighborhood",
          "",
          '<!-- codependix:start name="codependix-nx-projects" -->',
          "graph",
          '<!-- codependix:end name="codependix-nx-projects" -->',
        ].join("\n"),
        "utf8",
      );

      deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        markdownSection: {
          introLine: "Dependency graphs exported by codependix.",
          subheading: "File Imports",
        },
        mode: "write",
        resolvedOutput: toMarkdown("README.md", "codependix-file-imports"),
      });

      const written = await readFile(readmePath, "utf8");

      expect(written.match(/## 🕸️ Codependix/gu)).toHaveLength(1);
      expect(written).toContain("### Nx Neighborhood");
      expect(written).toContain("### File Imports");
    });

    it("reports a missing anchor as stale in check mode instead of throwing", async () => {
      await writeFile(path.join(projectRoot, "README.md"), "# empty", "utf8");

      const result = deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        markdownSection: {
          introLine: "Dependency graphs exported by codependix.",
          subheading: "Nx Neighborhood",
        },
        mode: "check",
        resolvedOutput: toMarkdown("README.md", "codependix-nx-projects"),
      });

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "logger",
        staleExports: [
          {
            anchor: "codependix-nx-projects",
            difference: "graph",
            path: "README.md",
          },
        ],
        stalePaths: ["README.md"],
      });
      await expect(
        readFile(path.join(projectRoot, "README.md"), "utf8"),
      ).resolves.toBe("# empty");
    });

    it("writes both a JSON and a markdown export for a both target", async () => {
      const resolvedOutput: DeliveryDestinations = {
        json: { path: "logger.json" },
        markdown: { anchor: undefined, path: "graph.md" },
        target: "both",
      };

      deliver({
        jsonContent: '{"name":"logger"}\n',
        markdownContent: "```mermaid\ngraph LR\n```",
        mode: "write",
        resolvedOutput,
      });

      await expect(
        readFile(path.join(projectRoot, "logger.json"), "utf8"),
      ).resolves.toContain("logger");
      await expect(
        readFile(path.join(projectRoot, "graph.md"), "utf8"),
      ).resolves.toContain("mermaid");
    });

    it("delivers nothing when the resolved target is none", () => {
      const resolvedOutput: DeliveryDestinations = {
        json: undefined,
        markdown: undefined,
        target: "none",
      };

      const result = deliver({
        mode: "write",
        resolvedOutput,
      });

      expect(result).toStrictEqual({
        isCurrent: true,
        projectName: "logger",
        staleExports: [],
        stalePaths: [],
      });
    });

    it("skips a json destination when no content was rendered for it", () => {
      const result = deliver({
        mode: "write",
        resolvedOutput: toJson("logger.json"),
      });

      expect(result).toStrictEqual({
        isCurrent: true,
        projectName: "logger",
        staleExports: [],
        stalePaths: [],
      });
    });

    it("classifies difference as formatting when JSON content differs only in formatting", async () => {
      const jsonPath = path.join(projectRoot, "logger.json");

      await writeFile(jsonPath, '{\n  "name": "logger"\n}\n', "utf8");

      const result = deliver({
        jsonContent: '{"name":"logger"}',
        mode: "check",
        resolvedOutput: toJson("logger.json"),
      });

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "logger",
        staleExports: [
          { anchor: undefined, difference: "formatting", path: "logger.json" },
        ],
        stalePaths: ["logger.json"],
      });
    });

    it("classifies difference as formatting when markdown differs only in whitespace", async () => {
      const mdPath = path.join(projectRoot, "graph.md");

      await writeFile(mdPath, "```mermaid\n  graph   LR\n```\n", "utf8");

      const result = deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        mode: "check",
        resolvedOutput: toMarkdown("graph.md"),
      });

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "logger",
        staleExports: [
          { anchor: undefined, difference: "formatting", path: "graph.md" },
        ],
        stalePaths: ["graph.md"],
      });
    });

    it("classifies difference as graph when JSON content is malformed", async () => {
      const jsonPath = path.join(projectRoot, "logger.json");

      await writeFile(jsonPath, "not-valid-json", "utf8");

      const result = deliver({
        jsonContent: '{"name":"logger"}',
        mode: "check",
        resolvedOutput: toJson("logger.json"),
      });

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "logger",
        staleExports: [
          { anchor: undefined, difference: "graph", path: "logger.json" },
        ],
        stalePaths: ["logger.json"],
      });
    });

    it("throws when checking an anchor in a file that does not exist", () => {
      expect(() =>
        deliver({
          markdownContent: "```mermaid\ngraph LR\n```",
          mode: "check",
          resolvedOutput: toMarkdown(
            "non-existent.md",
            "codependix-nx-projects",
          ),
        }),
      ).toThrow(AnchorNotFoundError);
    });

    it("classifies difference as graph when anchored markdown differs in diagram structure", async () => {
      const readmePath = path.join(projectRoot, "README.md");
      const fileContent = [
        "# logger",
        '<!-- codependix:start name="nx" -->',
        "```mermaid\ngraph TD\n```",
        '<!-- codependix:end name="nx" -->',
      ].join("\n");

      await writeFile(readmePath, fileContent, "utf8");

      const result = deliver({
        markdownContent: "```mermaid\ngraph LR\n```",
        mode: "check",
        resolvedOutput: toMarkdown("README.md", "nx"),
      });

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "logger",
        staleExports: [
          { anchor: "nx", difference: "graph", path: "README.md" },
        ],
        stalePaths: ["README.md"],
      });
    });
  });
});
