// 🛠️ Utilities

import { RunService } from "@codependix/core";

import { GateService } from "../../modules/gate/gate.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type { GateVerdict } from "../../modules/gate/gate.types";
import type { GateExecutorOptions } from "./executor.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Fails a project's task when a boundary finding is charged to that project. A broken
 * boundary in a dependency is only a note here.
 */
export default async function gateExecutor(
  options: GateExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const targetConfiguration =
    context.projectName === undefined || context.targetName === undefined
      ? undefined
      : context.projectGraph.nodes[context.projectName]?.data.targets?.[
          context.targetName
        ];
  const runContext = await openRunContext();
  let verdict: GateVerdict;

  // The run is called from here, not through a helper: every frame between
  // this and the analysis deepens the call stack the gate measures.
  try {
    const gateService = runContext.get(GateService);

    verdict = gateService.judgeRun(
      await runContext.get(RunService).mapWorkspace(
        gateService.prepareRun({
          cached: targetConfiguration?.cache === true,
          options,
          projectName: context.projectName,
          workspaceRoot: context.root,
        }),
        context.root,
      ),
    );
  } finally {
    await runContext.close();
  }

  if (verdict.terminalOutput !== "") {
    process.stdout.write(`${verdict.terminalOutput}\n`);
  }

  return { success: verdict.success };
}
