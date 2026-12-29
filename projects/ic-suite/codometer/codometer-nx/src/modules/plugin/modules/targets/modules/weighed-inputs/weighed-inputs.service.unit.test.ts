import { getFilesForOutputsBatch } from "nx/src/native";
import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { WeighedFilesModule } from "../../../../../weighed-files/weighed-files.module";
import { WeighedFilesService } from "../../../../../weighed-files/weighed-files.service";

import { WeighedInputsService } from "./weighed-inputs.service";

describe(WeighedInputsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WeighedInputsService, {
      mocks: [WeighedFilesService],
    });

    expect(instance).toBeInstanceOf(WeighedInputsService);
  });

  /** What Nx itself matches of a build that holds a report at each depth. */
  async function matched(report: string): Promise<string[]> {
    const { instance } = await buildTestingModule(WeighedInputsService, {
      imports: [WeighedFilesModule],
    });
    const root = createTemporaryDirectory("weighed-inputs");
    writeFileTree(
      root,
      Object.fromEntries(
        [
          "out/a.js",
          "out/sizes.json",
          "out/deep/b.js",
          "out/deep/sizes.json",
          "out/deep/more/sizes.json",
        ].map((file) => [file, "1"]),
      ),
    );
    const globs = instance
      .list({ globs: ["out/**"], nested: [], report })
      .flatMap((input) =>
        typeof input === "object" && "dependentTasksOutputFiles" in input
          ? input.dependentTasksOutputFiles
          : [],
      );

    return [
      ...new Set(
        getFilesForOutputsBatch(
          root,
          globs.map((glob) => [glob]),
        ).flat(),
      ),
    ].toSorted();
  }

  it("has Nx hash all of a build but the report directly in it", async () => {
    await expect(matched("out/sizes.json")).resolves.toStrictEqual([
      "out/a.js",
      "out/deep/b.js",
      "out/deep/more/sizes.json",
      "out/deep/sizes.json",
    ]);
  });

  it("has Nx hash all of a build that holds the report deeper, as no glob leaves it out", async () => {
    await expect(matched("out/deep/sizes.json")).resolves.toHaveLength(5);
  });
});
