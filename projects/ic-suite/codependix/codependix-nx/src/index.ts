// 📤 Exports
import path from "node:path";

import { logger } from "@nx/devkit";

import { resolvePluginService } from "./modules/plugin/plugin-context.utilities";
import { PROJECT_CONFIGURATION_GLOB } from "./modules/plugin/plugin.constants";

import type {
  CreateNodes,
  CreateNodesContext,
  CreateNodesResultArray,
} from "@nx/devkit";

export type { CodependixPluginOptions } from "./modules/plugin/plugin.types";

/** Infers the targets of each non-root project, reading options once. */
const createNodes: CreateNodes = [
  PROJECT_CONFIGURATION_GLOB,
  async (
    projectConfigurationFiles: readonly string[],
    options: unknown,
    context: CreateNodesContext,
  ): Promise<CreateNodesResultArray> => {
    const pluginService = await resolvePluginService();
    const targetsByProjectRoot = await pluginService.inferTargets({
      logger,
      options,
      projectConfigurationFiles,
      workspaceRoot: context.workspaceRoot,
    });

    // One pass that drops a file inference gave no targets, rather than a
    // map then a filter, which would put this callback past its breadth.
    return projectConfigurationFiles.flatMap(
      (projectConfigurationFile): CreateNodesResultArray => {
        const projectRoot = path.dirname(projectConfigurationFile);
        const targets = targetsByProjectRoot.get(projectRoot);

        return targets === undefined
          ? []
          : [
              [
                projectConfigurationFile,
                { projects: { [projectRoot]: { targets } } },
              ],
            ];
      },
    );
  },
];

const codependixPlugin = {
  createNodes,
  name: "@codependix/nx",
};

export default codependixPlugin;
