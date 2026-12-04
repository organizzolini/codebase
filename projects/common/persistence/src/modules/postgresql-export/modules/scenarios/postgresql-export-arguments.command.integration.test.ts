import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { createTemporaryDirectory } from "@codebase/testing";

import { runCliCommandLine } from "../../../../../testing/command-line-runner";
import { INTEGRATION_TEST_TIMEOUT_MILLISECONDS } from "../../../../../testing/fixture-persistence";

/** Every client tool the commands start, still run for real. */
const executions = vi.spyOn(ExecutionService.prototype, "executeAsync");

/** Nothing listens on port 1, so any connection attempt would fail loudly. */
const UNREACHABLE_SOURCE_URI =
  "postgresql://fixture_username:hunter2-secret@127.0.0.1:1/fixture_development";

describe("postgresql-export with missing arguments", () => {
  let directory: string;

  beforeEach(() => {
    directory = createTemporaryDirectory("fixture-arguments");
    executions.mockClear();
  });

  async function runExport(
    argv: readonly string[],
  ): ReturnType<typeof runCliCommandLine> {
    return runCliCommandLine({
      argv: ["postgresql-export", "--schema", "fixture", ...argv],
    });
  }

  it.each([
    [
      "no --source-uri",
      ["--table", "widgets", "--data"],
      "--source-uri is required",
    ],
    ["no --table", ["--source-uri", "<uri>", "--data"], "--table is required"],
    [
      "neither --data nor --ddl",
      ["--source-uri", "<uri>", "--table", "widgets"],
      "--data and/or --ddl is required",
    ],
  ])(
    "fails fast with %s, starting no process and writing no file",
    async (_case, argv, message) => {
      expect.hasAssertions();

      const file = path.join(directory, "never.dump");

      const result = await runExport([
        ...argv.map((value) =>
          value === "<uri>" ? UNREACHABLE_SOURCE_URI : value,
        ),
        "--file",
        file,
      ]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(message);
      expect(executions).not.toHaveBeenCalled();
      expect(fs.existsSync(file)).toBe(false);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "fails fast with no --file, starting no process",
    async () => {
      expect.hasAssertions();

      const result = await runExport([
        "--source-uri",
        UNREACHABLE_SOURCE_URI,
        "--table",
        "widgets",
        "--data",
      ]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("--file is required");
      expect(executions).not.toHaveBeenCalled();
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
