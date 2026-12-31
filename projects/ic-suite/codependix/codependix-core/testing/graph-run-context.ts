import { createBuiltGraphs } from "../src/modules/run/modules/measurement/measurement.constants";

import type { GraphRunContext } from "../src/modules/run/modules/run-context/run-context.types";

/**
 * Builds a run over one project at the working directory. Build and selected projects follow `projects` unless overridden.
 */
export function buildGraphRunContext(
  workingDirectory: string,
  overrides: Partial<GraphRunContext> = {},
): GraphRunContext {
  const projects = overrides.projects ?? [
    { absoluteRoot: workingDirectory, name: "codependix-nx", tags: [] },
  ];

  return {
    buildProjects: projects,
    builtGraphs: createBuiltGraphs(),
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
      projectTsconfigPath: "configuration/tsconfig.json",
      selection: { dependencies: true, projects: [], tags: [] },
      workspace: {},
    },
    enabledGraphTypes: new Set(["fileImports", "nestjsModules", "nxProjects"]),
    graph: { dependencies: {}, nodes: {} },
    mode: "write",
    projectConfigurations: new Map(),
    projects,
    selectedProjects: projects,
    workingDirectory,
    ...overrides,
  };
}
