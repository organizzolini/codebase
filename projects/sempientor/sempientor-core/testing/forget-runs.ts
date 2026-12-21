import { CheckpointerService } from "@codebase/inference";

/** Drops every saved graph run, so no test resumes a thread an earlier one left unfinished. */
export async function forgetRuns(database: {
  module: { get: (token: typeof CheckpointerService) => CheckpointerService };
}): Promise<void> {
  const checkpointer = database.module.get(CheckpointerService);
  const { schema } = checkpointer.connection();

  await checkpointer.saver();
  await checkpointer.query(
    `truncate "${schema}".checkpoints, "${schema}".checkpoint_blobs, "${schema}".checkpoint_writes`,
    [],
  );
}
