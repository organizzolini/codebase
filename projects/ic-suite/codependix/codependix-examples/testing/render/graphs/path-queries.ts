import { pathQueryService, pathReportService } from "../builders";
import { fence } from "../document";

import { ATLAS_CHAIN, buildProjectGraph, readProjects } from "./nx-graphs";

import type { ExampleDocument, ExampleSection } from "../render.types";
import type { GraphRunContext } from "@codependix/core";
import type { PathFormat } from "@codependix/output";

/** Builds the path-queries example document. */
export async function buildPathQueriesDocuments(): Promise<ExampleDocument[]> {
  return [
    {
      id: "path-queries",
      jsonExports: [],
      sections: [
        await buildPathSection({
          format: "markdown",
          from: "atlas-application",
          heading: "Nx projects: connecting path found",
          note: "How codependix path traces the shortest route between two Nx projects in the dependency graph.",
          to: "atlas-core",
        }),
        await buildPathSection({
          format: "markdown",
          from: "atlas-core",
          heading: "Nx projects: no connecting path",
          note: "When no path connects the two nodes, codependix exits cleanly with code 0 and reports plainly that no path connects them.",
          to: "atlas-application",
        }),
        await buildPathSection({
          format: "json",
          from: "atlas-application",
          heading: "Structured JSON format",
          note: "With `--format json`, the shortest path is rendered as machine-readable JSON for tooling and CI checks.",
          to: "atlas-core",
        }),
        await buildPathSection({
          format: "mermaid",
          from: "atlas-application",
          heading: "Mermaid diagram format",
          note: "With `--format mermaid`, the path is rendered as a directed flowchart diagram for documentation.",
          to: "atlas-core",
        }),
      ],
      summary:
        "How `codependix path <from> <to>` finds connecting paths between nodes across graph levels and formats the result as Markdown, JSON, or Mermaid.",
      title: "Finding paths between nodes",
    },
  ];
}

// 🛤️ Sections

/** Builds a run context for Nx projects graph queries over the atlas chain. */
function buildNxContext(): GraphRunContext {
  const projects = readProjects(ATLAS_CHAIN);

  return {
    buildProjects: projects,
    builtGraphs: {
      neighborhoods: new Map(),
      nestjs: new Map(),
      nx: new Map(),
      python: new Map(),
      typescript: new Map(),
    },
    configuration: {
      boundaries: {
        fileImports: { python: [], typescript: [] },
        nestjsModules: [],
        nxProjects: [],
      },
      description: "The graphs, by codependix.",
      exclude: [],
      include: ["**"],
      nestjsRootModules: {},
      nestjsSourceFolder: undefined,
      projectConfigurationPath: "codependix.config.ts",
      projectDetection: "contents",
      projectGraph: undefined,
      projectTsconfigPath: "tsconfig.json",
      selection: { dependencies: true, projects: [], tags: [] },
      workspace: {},
    },
    enabledGraphTypes: new Set(["nxProjects"]),
    graph: buildProjectGraph(ATLAS_CHAIN),
    mode: "check",
    projectConfigurations: new Map(),
    projects,
    selectedProjects: projects,
    workingDirectory: "/atlas",
  };
}

// 📄 Documents

/** Section showing what one path query over the atlas chain prints. */
async function buildPathSection(args: {
  format: PathFormat;
  from: string;
  heading: string;
  note: string;
  to: string;
}): Promise<ExampleSection> {
  const { format, from, heading, note, to } = args;
  const context = buildNxContext();
  const results = await pathQueryService.query({ context, from, to });
  const output = pathReportService.render({ format, results });

  return {
    body: format === "json" ? fence(output, "json") : output,
    heading,
    note,
  };
}
