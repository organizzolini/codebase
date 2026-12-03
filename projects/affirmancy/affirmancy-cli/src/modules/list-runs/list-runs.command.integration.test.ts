import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AFFIRMANCY_DATABASE_MIGRATIONS } from "@codebase/affirmancy-db";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { runCommand } from "../../../testing/run-command";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { Type } from "@nestjs/common";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;

/** The application module, imported after the environment is set. */
let MainModule: Type<unknown>;
let container: StartedPostgresContainer;
let previousEnvironment: NodeJS.ProcessEnv;

describe("affirmancy-cli list-runs", () => {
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

  it("says no run matches when nothing was ever run", async () => {
    const { failures, output } = await runCommand(MainModule, ["list-runs"]);

    expect(failures).toStrictEqual([]);
    expect(output).toBe("No runs match.\n");
  });

  it("needs no OpenRouter or SearxNG setting", async () => {
    Reflect.deleteProperty(process.env, "OPENROUTER_API_KEY");
    Reflect.deleteProperty(process.env, "OPENROUTER_MODEL");

    const { failures } = await runCommand(MainModule, [
      "list-runs",
      "--kind",
      "semantic",
      "--subject",
      "fehu",
      "--limit",
      "5",
    ]);

    expect(failures).toStrictEqual([]);
  });

  it("refuses a kind that is not a run kind", async () => {
    const { failures } = await runCommand(MainModule, [
      "list-runs",
      "--kind",
      "poem",
    ]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      '--kind must be one of affirmations, reference, semantic, not "poem"',
    ]);
  });

  it("refuses a limit that is not a whole number", async () => {
    const { failures } = await runCommand(MainModule, [
      "list-runs",
      "--limit",
      "0",
    ]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      '--limit must be a whole number of at least 1, not "0"',
    ]);
  });
});
