import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";

import { startPostgresContainer } from "@codebase/persistence/testing";

import { CheckpointerModule } from "../src/modules/checkpointer/checkpointer.module";
import { GraphRunsModule } from "../src/modules/graph-runs/graph-runs.module";
import { ThreadModule } from "../src/modules/thread/thread.module";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";

/** Starting Postgres takes longer than a test. */
export const CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** The project the testing database and variables are named for. */
export const CHECKPOINTER_TEST_PROJECT = "checkpoints";

/** A throwaway Postgres and a module connected to it. */
export interface CheckpointerDatabase {
  readonly close: () => Promise<void>;
  readonly container: StartedPostgresContainer;
  readonly module: TestingModule;
}

/** Starts Postgres and a Nest module with `CheckpointerModule.forRoot` reading its variables. */
export async function startCheckpointerDatabase(): Promise<CheckpointerDatabase> {
  const container = await startPostgresContainer({
    migrations: [],
    project: CHECKPOINTER_TEST_PROJECT,
  });
  const module = await Test.createTestingModule({
    imports: [
      ConfigModule.forRoot({
        ignoreEnvFile: true,
        isGlobal: true,
        load: [() => ({ ...container.environment })],
      }),
      CheckpointerModule.forRoot({ project: CHECKPOINTER_TEST_PROJECT }),
      GraphRunsModule,
      ThreadModule.forRoot({ project: CHECKPOINTER_TEST_PROJECT }),
    ],
  }).compile();

  return {
    close: async (): Promise<void> => {
      await module.close();
      await container.stop();
    },
    container,
    module,
  };
}
