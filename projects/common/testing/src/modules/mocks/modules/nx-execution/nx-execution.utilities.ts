import type { ExecutorContext, TaskGraph } from "@nx/devkit";

// 🌎 Public Functions

/** Builds the context Nx hands an executor, in an empty workspace at `/workspace` unless told otherwise. */
export function createExecutorContext(
  overrides: Readonly<Partial<ExecutorContext>> = {},
): ExecutorContext {
  const { root = "/workspace" } = overrides;

  return {
    cwd: root,
    isVerbose: false,
    nxJsonConfiguration: {},
    projectGraph: { dependencies: {}, nodes: {} },
    projectsConfigurations: { projects: {}, version: 2 },
    root,
    ...overrides,
  };
}

/** Builds the task graph of one `target` task for each project. */
export function createTaskGraph(
  target: string,
  projects: readonly string[],
): TaskGraph {
  return {
    continuousDependencies: {},
    dependencies: {},
    roots: [],
    tasks: Object.fromEntries(
      projects.map((project) => [
        `${project}:${target}`,
        {
          cache: true,
          id: `${project}:${target}`,
          outputs: [],
          overrides: {},
          parallelism: true,
          target: { project, target },
        },
      ]),
    ),
  };
}

// 🔏 Private Functions
