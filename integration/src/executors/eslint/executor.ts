// 🛠️ Utilities

import eslintBatchExecutor from "./batch-executor";

import type {
  EslintExecutorContext,
  EslintExecutorOptions,
} from "./eslint.types";

/** Runs one project's task as a batch of one, so that it reuses results too. */
export default async function eslintExecutor(
  options: EslintExecutorOptions,
  context: EslintExecutorContext,
): Promise<{ success: boolean }> {
  const { projectName } = context;

  if (projectName === undefined) {
    throw new Error("The eslint executor must be run against a project.");
  }

  const results = await eslintBatchExecutor(
    { tasks: { [projectName]: { target: { project: projectName } } } },
    { [projectName]: options },
    {},
    context,
  );
  const { success = false, terminalOutput = "" } = results[projectName] ?? {};

  if (success && terminalOutput !== "") {
    process.stdout.write(`${terminalOutput}\n`);
  }

  return { success };
}
