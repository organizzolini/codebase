import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  runCommand,
  startAffirmancyCli,
  STARTUP_TIMEOUT_MILLISECONDS,
} from "../../../testing/run-command";

import type { AffirmancyCli } from "../../../testing/run-command";

const UNKNOWN_THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

let affirmancy: AffirmancyCli;

describe("affirmancy-cli thread", () => {
  beforeAll(async () => {
    affirmancy = await startAffirmancyCli();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await affirmancy.stop();
  });

  it("rejects an id that is not a UUID", async () => {
    const { failures, output } = await runCommand(
      affirmancy.applicationModule,
      ["thread", "not-a-uuid"],
    );

    expect(failures.map(({ message }) => message)).toStrictEqual([
      '"not-a-uuid" is not a thread id; a thread id is a UUID such as the ones the threads command prints',
    ]);
    expect(output).toBe("");
  });

  it("says so, naming the id, when no thread has it", async () => {
    const { failures, output } = await runCommand(
      affirmancy.applicationModule,
      ["thread", UNKNOWN_THREAD_ID],
    );

    expect(failures.map(({ message }) => message)).toStrictEqual([
      `No thread has the id ${UNKNOWN_THREAD_ID}`,
    ]);
    expect(output).toBe("");
  });

  it("names the flag and the variable when --format is wrong", async () => {
    const { failures } = await runCommand(affirmancy.applicationModule, [
      "thread",
      UNKNOWN_THREAD_ID,
      "--format",
      "yaml",
    ]);

    expect(failures.map(({ message }) => message)).toStrictEqual([
      '--format (or AFFIRMANCY_FORMAT) must be one of json, markdown, not "yaml"',
    ]);
  });

  it("reads the format from AFFIRMANCY_FORMAT when the command line is silent", async () => {
    vi.stubEnv("AFFIRMANCY_FORMAT", "yaml");

    try {
      const { failures } = await runCommand(affirmancy.applicationModule, [
        "thread",
        UNKNOWN_THREAD_ID,
      ]);

      expect(failures.map(({ message }) => message)).toStrictEqual([
        '--format (or AFFIRMANCY_FORMAT) must be one of json, markdown, not "yaml"',
      ]);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
