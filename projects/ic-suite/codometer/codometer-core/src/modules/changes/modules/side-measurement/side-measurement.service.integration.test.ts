import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LinesService } from "../classification/modules/lines/lines.service";

import { sideOutputSchema } from "./side-measurement.constants";
import { SideMeasurementModule } from "./side-measurement.module";
import { SideMeasurementService } from "./side-measurement.service";

import type { SideProject } from "./side-measurement.types";

/** The real service, with all it measures with. */
async function build(): Promise<SideMeasurementService> {
  // The class under test needs a module to sit in; this one needs nothing.
  const { module } = await buildTestingModule(LinesService, {
    imports: [SideMeasurementModule],
  });

  return module.get(SideMeasurementService, { strict: false });
}

/** A project of a side, whose folder is also where its commands run. */
function sideProject(folder: string): SideProject {
  return {
    commandDirectory: folder,
    configurationPath: path.join(folder, "codometer.config.json"),
    excludeFrom: [path.join(folder, "rules")],
    workingDirectory: folder,
  };
}

describe(SideMeasurementService, () => {
  it("writes each project's report, or why it has none, in the order asked", async () => {
    expect.hasAssertions();

    const root = createTemporaryDirectory("side-measurement");
    writeFileTree(root, {
      "broken/codometer.config.json": "{",
      "whole/codometer.config.json": JSON.stringify({ format: "markdown" }),
      "whole/left-out.ts": "export const out = 1;\n",
      "whole/one.ts": "export const one = 1;\n",
      "whole/rules": "left-out.ts\n",
    });
    const requestPath = path.join(root, "request.json");
    const outputPath = path.join(root, "output.json");
    writeFileSync(
      requestPath,
      JSON.stringify({
        projects: [
          sideProject(path.join(root, "broken")),
          sideProject(path.join(root, "whole")),
        ],
      }),
    );

    const instance = await build();
    await instance.measure([requestPath, outputPath]);
    const { outcomes } = sideOutputSchema(2).parse(
      JSON.parse(readFileSync(outputPath, "utf8")),
    );
    const [broken, whole] = outcomes;

    expect(broken).toStrictEqual({
      error: expect.stringContaining("codometer.config.json") as string,
    });
    expect(
      whole !== undefined &&
        "report" in whole &&
        whole.report.targets
          .flatMap((target) => target.metrics)
          .find((metric) => metric.path === "typescript.files")?.value,
    ).toBe(1);
  });

  it.each([
    { args: [], what: "no files named" },
    { args: ["request.json"], what: "no output file named" },
  ])("refuses $what", async ({ args }) => {
    expect.hasAssertions();

    const instance = await build();

    await expect(instance.measure(args)).rejects.toThrow(/expected/i);
  });

  it("refuses a request that is not one, writing nothing", async () => {
    expect.hasAssertions();

    const root = createTemporaryDirectory("side-measurement");
    writeFileTree(root, { "request.json": '{ "projects": [{}] }' });
    const outputPath = path.join(root, "output.json");

    const instance = await build();

    await expect(
      instance.measure([path.join(root, "request.json"), outputPath]),
    ).rejects.toThrow("commandDirectory");
    expect(() => readFileSync(outputPath)).toThrow("ENOENT");
  });
});
