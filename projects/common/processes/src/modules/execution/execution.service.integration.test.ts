import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../testing/mocks";

import { ExecutionService } from "./execution.service";

describe(ExecutionService, () => {
  let service: ExecutionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ExecutionService));
  });

  it("runs a real process in a real directory and captures what it prints", async () => {
    expect.hasAssertions();

    const cwd = createTemporaryDirectory("workspace", TEMPORARY_ROOT);

    fs.writeFileSync(path.join(cwd, "note.txt"), "from disk");

    const script =
      "process.stdout.write(require('fs').readFileSync('note.txt','utf8'))";
    const result = await service.executeAsync(
      [process.execPath, "-e", script],
      { cwd },
    );

    expect(result).toStrictEqual({
      status: 0,
      stderr: "",
      stdout: "from disk",
      timedOut: false,
    });
  });
});
