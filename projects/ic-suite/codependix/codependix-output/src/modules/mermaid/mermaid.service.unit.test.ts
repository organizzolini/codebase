import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  PYTHON_IMPORT_GRAPH_UNCONNECTED,
  TYPESCRIPT_IMPORT_GRAPH_UNCONNECTED,
} from "./mermaid.constants";
import { MermaidService } from "./mermaid.service";

import type {
  Neighborhood,
  NestjsModuleGraph,
  PythonImportGraph,
  WorkspaceGraph,
} from "@codependix/interface";

/** Builds a module graph over the given module names, `edges` as source-to-target pairs. */
function buildModuleGraph(args: {
  ambientModuleNames?: string[];
  edges: [string, string][];
  moduleNames: string[];
}): NestjsModuleGraph {
  return {
    ambientModuleNames: args.ambientModuleNames ?? [],
    edges: args.edges.map(([source, target]) => ({ source, target })),
    isolatedModuleNames: [],
    nodes: args.moduleNames.map((name) => ({
      declaringFile: `src/${name}.ts`,
      name,
    })),
    projectName: "caelundas",
  };
}

describe(MermaidService, () => {
  let service: MermaidService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(MermaidService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MermaidService);

    expect(instance).toBeInstanceOf(MermaidService);
  });

  describe("renderNeighborhood", () => {
    it("renders the neighborhood and marks the project it centres on", () => {
      const neighborhood: Neighborhood = {
        dependencies: ["logger"],
        dependents: [],
        edges: [{ implicit: false, source: "caelundas", target: "logger" }],
        projectName: "caelundas",
      };

      expect(service.renderNeighborhood(neighborhood)).toBe(
        [
          "```mermaid",
          "graph LR",
          '  caelundas["caelundas"]',
          '  logger["logger"]',
          "  caelundas --> logger",
          "  classDef subject fill:#7c3aed,color:#fff,stroke:#4c1d95,stroke-width:2px",
          "  class caelundas subject",
          "```",
        ].join("\n"),
      );
    });

    it("draws an implicit edge dotted and explains it", () => {
      const neighborhood: Neighborhood = {
        dependencies: ["lexico-components"],
        dependents: [],
        edges: [
          { implicit: true, source: "lexico", target: "lexico-components" },
        ],
        projectName: "lexico",
      };

      const diagram = service.renderNeighborhood(neighborhood);

      expect(diagram).toContain("lexico -.-> lexico_components");
      expect(diagram).toContain("_Dashed edges are dependencies Nx inferred");
    });

    it("states in words that an unconnected project has no neighbors", () => {
      const neighborhood: Neighborhood = {
        dependencies: [],
        dependents: [],
        edges: [],
        projectName: "affirmancy",
      };

      expect(service.renderNeighborhood(neighborhood)).toBe(
        "_This project has no immediate Nx dependencies or dependents._",
      );
    });

    it("gives a hyphenated project name an identifier mermaid accepts", () => {
      const neighborhood: Neighborhood = {
        dependencies: ["logger"],
        dependents: [],
        edges: [{ implicit: false, source: "codometer-cli", target: "logger" }],
        projectName: "codometer-cli",
      };

      expect(service.renderNeighborhood(neighborhood)).toContain(
        '  codometer_cli["codometer-cli"]',
      );
      expect(service.renderNeighborhood(neighborhood)).toContain(
        "  codometer_cli --> logger",
      );
    });
  });

  describe("renderWorkspaceGraph", () => {
    it("renders every project and edge in the workspace", () => {
      const workspaceGraph: WorkspaceGraph = {
        edges: [{ implicit: false, source: "caelundas", target: "logger" }],
        projectNames: ["caelundas", "logger"],
      };

      expect(service.renderWorkspaceGraph(workspaceGraph)).toBe(
        [
          "```mermaid",
          "graph LR",
          '  caelundas["caelundas"]',
          '  logger["logger"]',
          "  caelundas --> logger",
          "```",
        ].join("\n"),
      );
    });

    it("draws an implicit edge dotted and explains it", () => {
      const workspaceGraph: WorkspaceGraph = {
        edges: [
          { implicit: true, source: "lexico", target: "lexico-components" },
        ],
        projectNames: ["lexico", "lexico-components"],
      };

      const diagram = service.renderWorkspaceGraph(workspaceGraph);

      expect(diagram).toContain("lexico -.-> lexico_components");
      expect(diagram).toContain("_Dashed edges are dependencies Nx inferred");
    });

    it("states in words that the workspace has no dependency edges", () => {
      expect(
        service.renderWorkspaceGraph({
          edges: [],
          projectNames: ["affirmancy"],
        }),
      ).toBe(
        "_This workspace has no Nx dependency edges between its projects._",
      );
    });

    it("gives a hyphenated project name an identifier mermaid accepts", () => {
      const diagram = service.renderWorkspaceGraph({
        edges: [{ implicit: false, source: "codometer-cli", target: "logger" }],
        projectNames: ["codometer-cli", "logger"],
      });

      expect(diagram).toContain('  codometer_cli["codometer-cli"]');
      expect(diagram).toContain("  codometer_cli --> logger");
    });
  });

  describe("renderModuleGraph", () => {
    it("renders a fenced mermaid diagram of the modules and their edges", () => {
      const graph = buildModuleGraph({
        edges: [["MainModule", "LoggerModule"]],
        moduleNames: ["LoggerModule", "MainModule"],
      });

      expect(service.renderModuleGraph(graph)).toBe(
        [
          "```mermaid",
          "flowchart LR",
          "  LoggerModule",
          "  MainModule",
          "  MainModule --> LoggerModule",
          "```",
        ].join("\n"),
      );
    });

    it("renders an ambient module as a rounded node with a legend", () => {
      const graph = buildModuleGraph({
        ambientModuleNames: ["GlobalModule"],
        edges: [],
        moduleNames: [
          "FirstModule",
          "GlobalModule",
          "MainModule",
          "SecondModule",
        ],
      });

      const diagram = service.renderModuleGraph(graph);

      expect(diagram).toContain("GlobalModule([GlobalModule])");
      expect(diagram).toContain("_Rounded modules are global");
    });

    it("states in words that an empty project has no modules to graph", () => {
      const graph = buildModuleGraph({ edges: [], moduleNames: [] });

      expect(service.renderModuleGraph(graph)).toBe(
        "_This project defines no NestJS modules to graph._",
      );
    });
  });

  describe("renderFileImportsWorkspaceGraph", () => {
    it("renders every qualified file and edge in the workspace", () => {
      expect(
        service.renderFileImportsWorkspaceGraph({
          edges: [
            {
              source: "logger/src/index.ts",
              target: "logger/src/helper.ts",
            },
          ],
          fileNames: ["logger/src/helper.ts", "logger/src/index.ts"],
        }),
      ).toBe(
        [
          "```mermaid",
          "graph LR",
          '  file_logger_src_helper_ts["logger/src/helper.ts"]',
          '  file_logger_src_index_ts["logger/src/index.ts"]',
          "  file_logger_src_index_ts --> file_logger_src_helper_ts",
          "```",
        ].join("\n"),
      );
    });

    it("states in words that the workspace has no internal file imports", () => {
      expect(
        service.renderFileImportsWorkspaceGraph({ edges: [], fileNames: [] }),
      ).toBe("_This workspace has no internal file imports, in any project._");
    });
  });

  describe("renderNestjsModulesWorkspaceGraph", () => {
    it("renders every qualified module and edge in the workspace", () => {
      expect(
        service.renderNestjsModulesWorkspaceGraph({
          edges: [
            {
              source: "codependix-cli/MainModule",
              target: "codependix-cli/LoggerModule",
            },
          ],
          moduleNames: [
            "codependix-cli/LoggerModule",
            "codependix-cli/MainModule",
          ],
        }),
      ).toBe(
        [
          "```mermaid",
          "graph LR",
          '  module_codependix_cli_LoggerModule["codependix-cli/LoggerModule"]',
          '  module_codependix_cli_MainModule["codependix-cli/MainModule"]',
          "  module_codependix_cli_MainModule --> module_codependix_cli_LoggerModule",
          "```",
        ].join("\n"),
      );
    });

    it("states in words that the workspace has no NestJS modules", () => {
      expect(
        service.renderNestjsModulesWorkspaceGraph({
          edges: [],
          moduleNames: [],
        }),
      ).toBe("_This workspace has no NestJS modules, in any project._");
    });
  });

  describe("renderTypescriptImportGraph", () => {
    it("renders the unconnected message when a project has no internal imports", () => {
      expect(
        service.renderTypescriptImportGraph({
          edges: [],
          fileNames: ["src/index.ts"],
          isolatedFileNames: ["src/index.ts"],
          projectName: "example",
        }),
      ).toBe(TYPESCRIPT_IMPORT_GRAPH_UNCONNECTED);
    });

    it("renders a fenced mermaid diagram with every file and edge", () => {
      const mermaid = service.renderTypescriptImportGraph({
        edges: [{ source: "src/index.ts", target: "src/helper.ts" }],
        fileNames: ["src/helper.ts", "src/index.ts"],
        isolatedFileNames: [],
        projectName: "example",
      });

      expect(mermaid).toContain("```mermaid");
      expect(mermaid).toContain("graph LR");
      expect(mermaid).toContain('["src/index.ts"]');
      expect(mermaid).toContain('["src/helper.ts"]');
      expect(mermaid).toContain("-->");
    });
  });

  describe("renderPythonImportGraph", () => {
    it("renders the unconnected message for a graph with no edges", () => {
      expect(
        service.renderPythonImportGraph({
          edges: [],
          fileNames: ["src/index.py"],
          isolatedFileNames: ["src/index.py"],
          projectName: "example",
        }),
      ).toBe(PYTHON_IMPORT_GRAPH_UNCONNECTED);
    });

    it("renders a fenced mermaid diagram for a graph with edges", () => {
      const rendered = service.renderPythonImportGraph({
        edges: [{ source: "src/index.py", target: "src/helper.py" }],
        fileNames: ["src/helper.py", "src/index.py"],
        isolatedFileNames: [],
        projectName: "example",
      });

      expect(rendered).toBe(
        [
          "```mermaid",
          "graph LR",
          '  file_src_helper_py["src/helper.py"]',
          '  file_src_index_py["src/index.py"]',
          "  file_src_index_py --> file_src_helper_py",
          "```",
        ].join("\n"),
      );
    });
  });

  it("draws one diagram for each language a project holds", () => {
    const graph = (name: string): PythonImportGraph => ({
      edges: [{ source: `a.${name}`, target: `b.${name}` }],
      fileNames: [`a.${name}`, `b.${name}`],
      isolatedFileNames: [],
      projectName: "app",
    });
    const python = service.renderPythonImportGraph(graph("py"));
    const typescript = service.renderTypescriptImportGraph(graph("ts"));

    expect(
      service.renderFileImports({
        python: graph("py"),
        typescript: graph("ts"),
      }),
    ).toBe(`**TypeScript**\n\n${typescript}\n\n**Python**\n\n${python}`);
    expect(
      service.renderFileImports({ python: graph("py"), typescript: undefined }),
    ).toBe(python);
    expect(
      service.renderFileImports({ python: undefined, typescript: graph("ts") }),
    ).toBe(typescript);
  });
});
