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

    return projectConfigurationFiles
      .map((projectConfigurationFile): CreateNodesResultArray[number] => {
        const projectRoot = path.dirname(projectConfigurationFile);
        const targets = targetsByProjectRoot.get(projectRoot);

        return [
          projectConfigurationFile,
          targets === undefined
            ? {}
            : { projects: { [projectRoot]: { targets } } },
        ];
      })
      .filter(([, result]) => Object.keys(result).length > 0);
  },
];

const callidescopePlugin = {
  createNodes,
  name: "@callidescope/nx",
};

export default callidescopePlugin;
