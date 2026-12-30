import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasurementService } from "../../../measurement/measurement.service";

import { sideOutcomeSchema } from "./side-measurement.constants";
import { SideMeasurementService } from "./side-measurement.service";

/** The file a side writes when its measurement is what `set` makes it. */
async function writtenBy(
  set: (measurement: MeasurementService, root: string) => void,
): Promise<unknown> {
  const root = createTemporaryDirectory("coinagerie-side");
  const request = path.join(root, "request.json");
  const output = path.join(root, "output.json");
  writeFileSync(
    request,
    JSON.stringify({
      directories: [],
      projectConfigurationPath: "c.ts",
      shouldListOthers: true,
      workspaceRoot: root,
    }),
  );
  const measurementService = createMock<MeasurementService>();
  set(measurementService, root);
  const { instance } = await buildTestingModule(SideMeasurementService, {
    providers: [{ provide: MeasurementService, useValue: measurementService }],
  });

  await instance.measure([request, output]);

  return JSON.parse(readFileSync(output, "utf8"));
}

describe(SideMeasurementService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SideMeasurementService, {
      mocks: [MeasurementService],
    });

    expect(instance).toBeInstanceOf(SideMeasurementService);
  });

  it("writes words as pairs, so each reads back as a word", async () => {
    const words = new Map([["__proto__", "A link."]]);

    const written = await writtenBy((measurement) => {
      vi.mocked(measurement.measure).mockResolvedValue({
        projects: [{ name: "a", root: "a", words }],
      });
    });

    expect(sideOutcomeSchema.parse(written)).toStrictEqual({
      measurement: { projects: [{ name: "a", root: "a", words }] },
    });
  });

  it("asks for, and writes, the glossaries of the projects not measured", async () => {
    const glossaries = [{ name: "b", words: ["__proto__"] }];
    let measure: MeasurementService["measure"] | undefined;

    const written = await writtenBy((measurement) => {
      measure = vi
        .mocked(measurement.measure)
        .mockResolvedValue({ glossaries, projects: [] });
    });

    expect(measure).toHaveBeenCalledWith(
      expect.objectContaining({ shouldListOthers: true }),
    );
    expect(sideOutcomeSchema.parse(written)).toStrictEqual({
      measurement: { glossaries, projects: [] },
    });
  });

  it.each([
    [
      "an error",
      (root: string) => new Error(`${root}/packages/app is broken`),
      "packages/app is broken",
    ],
    ["anything else thrown", () => "stopped", "stopped"],
  ])(
    "writes %s as its failure, paths told from its root",
    async (_case, error, failure) => {
      await expect(
        writtenBy((measurement, root) => {
          vi.mocked(measurement.measure).mockRejectedValue(error(root));
        }),
      ).resolves.toStrictEqual({ failure });
    },
  );
});
