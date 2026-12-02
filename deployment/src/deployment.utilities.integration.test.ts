import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { createTemporaryDirectory } from "@codebase/testing";

import { TEMPORARY_ROOT } from "../testing/mocks";

import { stderrOf } from "./deployment.utilities";

describe("deployment utilities over the processes they run", () => {
  it("names why a command that is not installed never ran", () => {
    expect.hasAssertions();

    const result = new ExecutionService().execute([
      "deployment-missing-executable",
    ]);

    expect(result.status).toBe(1);
    expect(stderrOf(result)).toMatch(/^spawnSync .*ENOENT$/v);
  });

  it("writes a binary output to its file byte for byte", () => {
    expect.hasAssertions();

    const file = path.join(
      createTemporaryDirectory("workspace", TEMPORARY_ROOT),
      "output.bin",
    );
    const result = new ExecutionService().execute(
      [
        process.execPath,
        "-e",
        "process.stdout.write(Buffer.from([0, 255, 128, 10])); process.stderr.write('warned'); process.exit(2)",
      ],
      { output: { file } },
    );

    expect(result).toMatchObject({ status: 2, stderr: "warned", stdout: "" });
    expect([...fs.readFileSync(file)]).toStrictEqual([0, 255, 128, 10]);
  });

  it("closes standard input at once for a captured command", () => {
    expect.hasAssertions();

    const result = new ExecutionService().execute([
      process.execPath,
      "-e",
      "process.stdin.pipe(process.stdout)",
    ]);

    expect(result).toMatchObject({ status: 0, stderr: "", stdout: "" });
  });
});
