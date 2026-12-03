import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { AFFIRMANCY_DATABASE_MIGRATIONS } from "@codebase/affirmancy-db";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { runCommand } from "../../../../../testing/run-command";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { Type } from "@nestjs/common";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;

/** The application module, imported after the environment is set. */
let AffirmancyCliModule: Type<unknown>;
let container: StartedPostgresContainer;
let previousEnvironment: NodeJS.ProcessEnv;

describe("affirmancy-cli threads", () => {
  beforeAll(async () => {
    previousEnvironment = { ...process.env };
    container = await startPostgresContainer({
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
    });
    Object.assign(process.env, container.environment);
    ({ AffirmancyCliModule } =
      await import("../../../../affirmancy-cli.module"));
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

  it("says no thread matches when nothing was ever run", async () => {
    const { failures, output } = await runCommand(AffirmancyCliModule, [
      "threads",
    ]);

    expect(failures).toStrictEqual([]);
    expect(output).toBe("No threads match.\n");
  });

  it("needs no OpenRouter or SearxNG setting", async () => {
    Reflect.deleteProperty(process.env, "OPENROUTER_API_KEY");
    Reflect.deleteProperty(process.env, "OPENROUTER_MODEL");

    const { failures } = await runCommand(AffirmancyCliModule, [
      "threads",
      "--kind",
      "reference",
      "--subject",
      "fehu",
      "--limit",
      "5",
    ]);

    expect(failures).toStrictEqual([]);
  });

  it("refuses a kind that is not a thread kind", async () => {
    const { failures } = await runCommand(AffirmancyCliModule, [
      "threads",
      "--kind",
      "poem",
    ]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      '--kind (or AFFIRMANCY_KIND) must be one of affirmations, reference, not "poem"',
    ]);
  });

  it("refuses a limit that is not a whole number", async () => {
    const { failures } = await runCommand(AffirmancyCliModule, [
      "threads",
      "--limit",
      "0",
    ]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      '--limit (or AFFIRMANCY_LIMIT) must be a whole number of at least 1, not "0"',
    ]);
  });

  it("reads a flag from its AFFIRMANCY_ variable when the command line is silent", async () => {
    vi.stubEnv("AFFIRMANCY_LIMIT", "0");

    try {
      const { failures } = await runCommand(AffirmancyCliModule, ["threads"]);

      expect(failures.map(({ message }) => message)).toStrictEqual([
        '--limit (or AFFIRMANCY_LIMIT) must be a whole number of at least 1, not "0"',
      ]);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("lets the command line win over the variable", async () => {
    vi.stubEnv("AFFIRMANCY_LIMIT", "0");

    try {
      const { failures, output } = await runCommand(AffirmancyCliModule, [
        "threads",
        "--limit",
        "5",
      ]);

      expect(failures).toStrictEqual([]);
      expect(output).toBe("No threads match.\n");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
