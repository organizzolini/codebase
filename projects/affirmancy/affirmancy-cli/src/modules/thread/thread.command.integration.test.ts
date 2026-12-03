import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AFFIRMANCY_DATABASE_MIGRATIONS } from "@codebase/affirmancy-db";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { runCommand } from "../../../testing/run-command";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { Type } from "@nestjs/common";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const UNKNOWN_THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

/** The application module, imported after the environment is set. */
let MainModule: Type<unknown>;
let container: StartedPostgresContainer;
let previousEnvironment: NodeJS.ProcessEnv;

describe("affirmancy-cli thread", () => {
  beforeAll(async () => {
    previousEnvironment = { ...process.env };
    container = await startPostgresContainer({
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
    });
    Object.assign(process.env, container.environment);
    ({ MainModule } = await import("../../affirmancy-cli.module"));
  }, STARTUP_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    for (const key of Object.keys(process.env)) {
      if (!(key in previousEnvironment)) {
        Reflect.deleteProperty(process.env, key);
      }
    }

    Object.assign(process.env, previousEnvironment);
    await container.stop();
  });

  it("rejects an id that is not a UUID", async () => {
    const { failures, output } = await runCommand(MainModule, [
      "thread",
      "not-a-uuid",
    ]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      '"not-a-uuid" is not a thread id; a thread id is a UUID such as the ones the threads command prints',
    ]);
    expect(output).toBe("");
  });

  it("says so, naming the id, when no thread has it", async () => {
    const { failures, output } = await runCommand(MainModule, [
      "thread",
      UNKNOWN_THREAD_ID,
    ]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      `No thread has the id ${UNKNOWN_THREAD_ID}`,
    ]);
    expect(output).toBe("");
  });
});
