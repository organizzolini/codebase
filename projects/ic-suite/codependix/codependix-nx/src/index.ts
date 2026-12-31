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

/** Infers the targets of each project, reading options once. */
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

    const seenRoots = new Set<string>();

    // One pass that drops a file inference gave no targets, and a project's
    // second manifest, keeping this callback within its breadth.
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

const codependixPlugin = {
  createNodes,
  name: "@codependix/nx",
};

export default codependixPlugin;
