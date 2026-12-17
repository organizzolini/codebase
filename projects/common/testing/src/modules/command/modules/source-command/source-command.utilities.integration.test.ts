import path from "node:path";

import { describe, expect, it } from "vitest";

import { REPORT_PROCESS_ENTRY } from "../../../../../testing/fixtures/report-process.main";
import { withoutNodeWarnings } from "../../command.utilities";

import { runSourceCommand } from "./source-command.utilities";

// 🧪 Tests

const PACKAGE_DIRECTORY = path.resolve(import.meta.dirname, "../../../../..");

describe(runSourceCommand, () => {
  it("runs a TypeScript entry through swc, with color off, and captures both streams", async () => {
    const result = await runSourceCommand({
      args: ["3", "alpha"],
      directory: PACKAGE_DIRECTORY,
      entry: REPORT_PROCESS_ENTRY,
      environment: { FORCE_COLOR: "1", GREETING: "salve" },
    });

    expect(result.exitCode).toBe(3);
    expect(withoutNodeWarnings(result.stderr)).toBe("diagnostic");
    expect(JSON.parse(result.stdout)).toMatchObject({
      args: ["alpha"],
      cwd: PACKAGE_DIRECTORY,
      forceColor: "0",
      greeting: "salve",
    });
    // A cold swc start on a busy runner outlasts the default timeout.
  }, 60_000);

  it("reports an exit code of 1 when the run is stopped by its timeout", async () => {
    const result = await runSourceCommand({
      directory: PACKAGE_DIRECTORY,
      entry: REPORT_PROCESS_ENTRY,
      timeout: 1,
    });

    expect(result.exitCode).toBe(1);
  });
});
