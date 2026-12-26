import { ConfigurationModule } from "@coinagerie/input";
import { beforeAll, describe, expect, it } from "vitest";

import { createFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VocabularyModule } from "../../../vocabulary/vocabulary.module";

import { MeasurementService } from "./measurement.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** The real layers the measurement composes. */
const DEPENDENCIES = {
  imports: [ConfigurationModule, VocabularyModule],
} satisfies TestingModuleOptions;

describe(MeasurementService, () => {
  let service: MeasurementService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      MeasurementService,
      DEPENDENCIES,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MeasurementService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(MeasurementService);
  });

  it("reads a project's configuration and the words its code uses", async () => {
    const root = createFileTree(
      {
        "coinagerie.config.ts": "export default {};\n",
        "main.ts": "const answerValue = 1;\n",
      },
      { git: true, label: "measurement" },
    );
    const { configuration, words } = await service.readProject({
      configurationPath: "coinagerie.config.ts",
      workingDirectory: root,
    });

    expect(configuration.directory).toBe(root);
    expect(words).toContain("answer");
  });
});
