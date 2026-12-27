import { ConfigurationModule } from "@coinagerie/input";
import { DeliveryModule } from "@coinagerie/output";
import { beforeAll, describe, expect, it } from "vitest";

import { ProjectMovesModule } from "@codebase/processes";
import { createFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DiscoveryModule } from "../../../vocabulary/modules/discovery/discovery.module";
import { VocabularyModule } from "../../../vocabulary/vocabulary.module";

import { MeasurementService } from "./measurement.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** The real layers the measurement composes. */
const DEPENDENCIES = {
  imports: [
    ConfigurationModule,
    DeliveryModule,
    DiscoveryModule,
    ProjectMovesModule,
    VocabularyModule,
  ],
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

  /** A workspace of projects, one without a manifest, and a template. */
  function workspace(extra: Record<string, string> = {}): string {
    const configuration =
      'export default { exclude: { paths: ["configuration/**", "*.json"] }, outputs: [{ path: "words.json", type: "json" }] };\n';

    return createFileTree(
      {
        "bare/configuration/coinagerie.config.ts": configuration,
        "bare/main.ts": "const bare = 1;\n",
        "libraries/named/configuration/coinagerie.config.ts": configuration,
        "libraries/named/main.ts": "const answerValue = 1;\n",
        "libraries/named/package.json": JSON.stringify({
          name: "@fixture/named",
        }),
        "libraries/named/words.json": JSON.stringify({
          answer: "A reply.",
          stale: "Gone.",
        }),
        "templates/{{name}}/configuration/coinagerie.config.ts": "{{ broken",
        ...extra,
      },
      { git: true, label: "measure" },
    );
  }

  it("measures each project's words with the definitions its glossary gives", async () => {
    const measurement = await service.measure({
      projectConfigurationPath: "configuration/coinagerie.config.ts",
      workingDirectory: workspace(),
    });

    expect(
      measurement.projects.map(({ name, root, words }) => [
        name,
        root,
        [...words],
      ]),
    ).toStrictEqual([
      [
        "bare",
        "bare",
        [
          ["bare", ""],
          ["main", ""],
        ],
      ],
      [
        "@fixture/named",
        "libraries/named",
        [
          ["answer", "A reply."],
          ["main", ""],
          ["value", ""],
        ],
      ],
    ]);
  });

  it("measures the root itself, and only the folders asked for", async () => {
    const root = workspace({
      "configuration/coinagerie.config.ts": "export default {};\n",
      "package.json": JSON.stringify({ private: true }),
    });

    const all = await service.measure({
      projectConfigurationPath: "./configuration/coinagerie.config.ts",
      workingDirectory: root,
    });
    const chosen = await service.measure({
      directories: ["libraries/named/"],
      projectConfigurationPath: "configuration/coinagerie.config.ts",
      workingDirectory: root,
    });

    const none = await service.measure({
      directories: [],
      projectConfigurationPath: "configuration/coinagerie.config.ts",
      workingDirectory: root,
    });

    expect(all.projects.map(({ name }) => name)).toContain(".");
    expect(none.projects).toStrictEqual([]);
    expect(chosen.projects.map(({ name }) => name)).toStrictEqual([
      "@fixture/named",
    ]);
  });

  it("lists, when asked, what the glossaries of the projects it leaves unmeasured list", async () => {
    const measurement = await service.measure({
      directories: ["bare"],
      projectConfigurationPath: "configuration/coinagerie.config.ts",
      shouldListOthers: true,
      workingDirectory: workspace(),
    });

    expect(measurement.projects.map(({ name }) => name)).toStrictEqual([
      "bare",
    ]);
    // `main` and `value` are in its code and not its glossary, so no scan.
    expect(measurement.glossaries).toStrictEqual([
      { name: "@fixture/named", words: ["answer", "stale"] },
    ]);
  });

  it("names an unmeasured project whose glossary cannot be read", async () => {
    await expect(
      service.measure({
        directories: ["bare"],
        projectConfigurationPath: "configuration/coinagerie.config.ts",
        shouldListOthers: true,
        workingDirectory: workspace({ "libraries/named/words.json": "[]" }),
      }),
    ).rejects.toThrow("Could not measure libraries/named");
  });

  it.each([
    [
      "a malformed glossary",
      { "libraries/named/words.json": "[]" },
      /Could not measure libraries\/named: Cannot parse the glossary/u,
    ],
    [
      "a broken configuration",
      { "bare/configuration/coinagerie.config.ts": "export default {" },
      /Could not measure bare: Cannot read the coinagerie configuration/u,
    ],
  ])("names the project that holds %s", async (_case, files, message) => {
    await expect(
      service.measure({
        projectConfigurationPath: "configuration/coinagerie.config.ts",
        workingDirectory: workspace(files),
      }),
    ).rejects.toThrow(message);
  });
});
