import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  runCommand,
  startAffirmancyCli,
  STARTUP_TIMEOUT_MILLISECONDS,
} from "../../../../../testing/run-command";

import type { AffirmancyCli } from "../../../../../testing/run-command";

let affirmancy: AffirmancyCli;

describe("affirmancy-cli threads", () => {
  beforeAll(async () => {
    affirmancy = await startAffirmancyCli();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await affirmancy.stop();
  });

  it("says no thread matches when nothing was ever run", async () => {
    const { failures, output } = await runCommand(
      affirmancy.applicationModule,
      ["threads"],
    );

    expect(failures).toStrictEqual([]);
    expect(output).toBe("No threads match.\n");
  });

  it("needs no OpenRouter or SearxNG setting", async () => {
    Reflect.deleteProperty(process.env, "OPENROUTER_API_KEY");
    Reflect.deleteProperty(process.env, "OPENROUTER_MODEL");

    const { failures } = await runCommand(affirmancy.applicationModule, [
      "threads",
      "--subject",
      "fehu",
      "--limit",
      "5",
    ]);

    expect(failures).toStrictEqual([]);
  });

  it("refuses a limit that is not a whole number", async () => {
    const { failures } = await runCommand(affirmancy.applicationModule, [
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
      const { failures } = await runCommand(affirmancy.applicationModule, [
        "threads",
      ]);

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
      const { failures, output } = await runCommand(
        affirmancy.applicationModule,
        ["threads", "--limit", "5"],
      );

      expect(failures).toStrictEqual([]);
      expect(output).toBe("No threads match.\n");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
