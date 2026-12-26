// 📤 Exports
import path from "node:path";

import { COINAGERIE_NX_PLUGIN_NAME } from "./modules/options/options.constants";
import { resolvePluginService } from "./modules/plugin/plugin-context.utilities";
import { PROJECT_MANIFEST_GLOB } from "./modules/plugin/plugin.constants";

import type {
  CreateNodes,
  CreateNodesContext,
  CreateNodesResultArray,
} from "@nx/devkit";

export type {
  CoinageriePluginOptions,
  PluginInput,
} from "./modules/options/options.types";

/** Infers the targets where the configured configuration exists. */
const createNodes: CreateNodes = [
  PROJECT_MANIFEST_GLOB,
  async (
    projectFiles: readonly string[],
    options: unknown,
    context: CreateNodesContext,
  ): Promise<CreateNodesResultArray> => {
    const pluginService = await resolvePluginService();
    const targetsByProjectRoot = await pluginService.inferTargets({
      options,
      projectFiles,
      workspaceRoot: context.workspaceRoot,
    });

    const seenRoots = new Set<string>();

    return projectFiles.flatMap((projectFile): CreateNodesResultArray => {
      const projectRoot = path.posix.dirname(projectFile);
      const targets = targetsByProjectRoot.get(projectRoot);

      if (targets === undefined || seenRoots.has(projectRoot)) {
        return [];
      }

      seenRoots.add(projectRoot);

      return [[projectFile, { projects: { [projectRoot]: { targets } } }]];
    });
  },
];

const coinageriePlugin = {
  createNodes,
  name: COINAGERIE_NX_PLUGIN_NAME,
};

export default coinageriePlugin;
