// 📤 Exports
import path from "node:path";

import { PROJECT_CONFIGURATION_GLOB } from "./modules/plugin/plugin.constants";
import { resolvePluginService } from "./plugin-context.utilities";

import type {
  CreateNodes,
  CreateNodesContext,
  CreateNodesResultArray,
} from "@nx/devkit";

export type { CallidescopePluginOptions } from "./modules/options/options.types";
export type { ProjectsService } from "./modules/projects/projects.service";
export type {
  NxProject,
  ResolvedProjectDirectories,
  ResolvedProjectSelection,
} from "./modules/projects/projects.types";
export { resolveProjectsService } from "./plugin-context.utilities";

/** Infers targets onto each project with a tsconfig at `projectTsconfigPath`. */
const createNodes: CreateNodes = [
  PROJECT_CONFIGURATION_GLOB,
  async (
    projectConfigurationFiles: readonly string[],
    options: unknown,
    context: CreateNodesContext,
  ): Promise<CreateNodesResultArray> => {
    const pluginService = await resolvePluginService();
    const targetsByProjectRoot = await pluginService.inferTargets({
      options,
      projectConfigurationFiles,
      workspaceRoot: context.workspaceRoot,
    });

    const seenRoots = new Set<string>();

    return projectConfigurationFiles.flatMap(
      (projectConfigurationFile): CreateNodesResultArray => {
        const projectRoot = path.dirname(projectConfigurationFile);
        const targets = targetsByProjectRoot.get(projectRoot);

        if (targets === undefined || seenRoots.has(projectRoot)) {
          return [];
        }

        seenRoots.add(projectRoot);

        return [
          [
            projectConfigurationFile,
            { projects: { [projectRoot]: { targets } } },
          ],
        ];
      },
    );
  },
];

const callidescopePlugin = {
  createNodes,
  name: "@callidescope/nx",
};

export default callidescopePlugin;
