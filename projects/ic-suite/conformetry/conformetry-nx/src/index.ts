// 📤 Exports
import path from "node:path";

import { PROJECT_CONFIGURATION_GLOB } from "./modules/plugin/plugin.constants";
import { resolvePluginService } from "./plugin-context.utilities";

import type {
  CreateNodes,
  CreateNodesContext,
  CreateNodesResultArray,
  Tree,
} from "@nx/devkit";

export { MainModule } from "./conformetry-nx.module";
export { AdapterModule } from "./modules/adapter/adapter.module";
export { AdapterService } from "./modules/adapter/adapter.service";
export { InstancesModule } from "./modules/instances/instances.module";
export { InstancesService } from "./modules/instances/instances.service";
export type { ProjectScope } from "./modules/instances/instances.types";
export { OptionsModule } from "./modules/options/options.module";
export { OptionsService } from "./modules/options/options.service";
export type { ConformetryPluginOptions } from "./modules/options/options.types";
export { PluginModule } from "./modules/plugin/plugin.module";
export { PluginService } from "./modules/plugin/plugin.service";
export { ScopeModule } from "./modules/scope/scope.module";
export { ScopeService } from "./modules/scope/scope.service";
export type {
  ConformetryNxConfiguration,
  ConformetryNxGeneratorDefinition,
  ConformetryNxInstanceGroup,
  ConformetryNxProjectInstanceGroup,
  ConformetryNxWorkspaceInstanceGroup,
} from "./modules/scope/scope.types";
export {
  bootstrapPlugin,
  resolvePluginService,
  runBootstrapCli,
} from "./plugin-context.utilities";

/** Infers `conformetry-validate` per instance-holding project, reading config once. */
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

    // A folder may hold both manifests, and its project is inferred once.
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

const conformetryPlugin = {
  createNodes,
  name: "@conformetry/nx",
};

export default conformetryPlugin;

/**
 * Runs one configured generator against an Nx tree.
 *
 * The package declares only `sync`; which generators exist is the consumer's configuration.
 */
export async function runConformetryGenerator(args: {
  generatorName: string;
  options?: Record<string, unknown>;
  tree: Tree;
}): Promise<string[]> {
  const pluginService = await resolvePluginService();

  return await pluginService.runGenerator({
    generatorName: args.generatorName,
    options: args.options ?? {},
    tree: args.tree,
    workspaceRoot: args.tree.root,
  });
}
