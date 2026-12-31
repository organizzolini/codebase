import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  ConfigurationModule,
  ConfigurationService,
  type LoadedCallidescopeConfiguration,
} from "@callidescope/input";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { ProjectMovesModule, ProjectMovesService } from "@codebase/processes";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CallidescopeModule } from "../../../callidescope/callidescope.module";
import { CallidescopeService } from "../../../callidescope/callidescope.service";
import { TracedProjectsModule } from "../../../workspace/modules/traced-projects/traced-projects.module";
import { TracedProjectsService } from "../../../workspace/modules/traced-projects/traced-projects.service";

import { sideOutcomeSchema } from "./side-measurement.constants";
import { SideMeasurementService } from "./side-measurement.service";

import type { CallidescopeMeasurement } from "../../../callidescope/callidescope.types";
import type { SideOutcome, SideRequest } from "./side-measurement.types";

/** Call stacks of a project the ignore files and request name. */
const CALL_STACKS = {
  callables: [],
  entryPoints: [],
  projectNames: ["packages/example"],
};

/** A measurement, of which a side sends back what a comparison reads. */
const MEASUREMENT = createMock<CallidescopeMeasurement>({
  callStacks: CALL_STACKS,
  unresolvedAddresses: [
    {
      address: "src/gone.ts#run",
      projectName: "app",
      resolution: { kind: "not-found" },
    },
  ],
});

describe(SideMeasurementService, () => {
  const callidescopeService = createMock<CallidescopeService>();
  const configurationService = createMock<ConfigurationService>();
  const tracedProjectsService = createMock<TracedProjectsService>();
  let root: string;
  let measure: (
    directories: string[],
    overrides?: Partial<SideRequest>,
  ) => Promise<SideOutcome>;

  beforeEach(async () => {
    const { instance } = await buildTestingModule(SideMeasurementService, {
      providers: [
        { provide: CallidescopeService, useValue: callidescopeService },
        { provide: ConfigurationService, useValue: configurationService },
        ProjectMovesService,
        { provide: TracedProjectsService, useValue: tracedProjectsService },
      ],
    });
    const service: SideMeasurementService = instance;
    root = createTemporaryDirectory("side-measurement");
    mkdirSync(path.join(root, "packages/example"), { recursive: true });
    writeFileSync(path.join(root, "packages/example/tsconfig.json"), "{}");
    callidescopeService.measure.mockReset().mockResolvedValue(MEASUREMENT);
    // The real rule, which this service only asks for.
    configurationService.resolveDirectories.mockImplementation(
      ({ configured, named }) =>
        named !== undefined && named.length > 0 ? [...named] : configured,
    );
    configurationService.loadConfigurationFile.mockResolvedValue(
      createMock<LoadedCallidescopeConfiguration>({
        configuration: {
          directories: [],
          excludeFrom: [".ignore"],
          projectTsconfigPath: "tsconfig.json",
        },
      }),
    );
    measure = async (directories, overrides = {}) => {
      const request = path.join(root, "request.json");
      const output = path.join(root, "output.json");
      writeFileSync(
        request,
        JSON.stringify({
          addressRenames: [["src/new.ts", "src/old.ts"]],
          configurationPath: "/after/callidescope.config.ts",
          configurationRoot: root,
          directories,
          projectMoves: [],
          side: "before",
          workspaceRoot: root,
          ...overrides,
        }),
      );
      await service.measure([request, output]);

      return sideOutcomeSchema.parse(JSON.parse(readFileSync(output, "utf8")));
    };
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SideMeasurementService, {
      imports: [
        CallidescopeModule,
        ConfigurationModule,
        ProjectMovesModule,
        TracedProjectsModule,
      ],
    });

    expect(instance).toBeInstanceOf(SideMeasurementService);
  });

  it("measures the directories that hold a project, under the after side's configuration", async () => {
    expect.hasAssertions();

    await expect(
      measure(["packages/example", "packages/gone"]),
    ).resolves.toStrictEqual({
      absent: ["packages/gone"],
      callStacks: CALL_STACKS,
      unresolved: [
        { address: "src/gone.ts#run", kind: "not-found", projectName: "app" },
      ],
    });
    expect(callidescopeService.measure.mock.lastCall?.[0]).toMatchObject({
      addressRenames: new Map([["src/new.ts", "src/old.ts"]]),
      configuration: { excludeFrom: [path.join(root, ".ignore")] },
      directories: ["packages/example"],
      projectConfigurationRoot: root,
    });
  });

  it.each([
    [true, { absent: [], callStacks: CALL_STACKS }],
    [false, { absent: ["."], callStacks: { callables: [] } }],
  ])(
    "asks whether the workspace traces a root it is named: %s",
    async (isTraced, expected) => {
      expect.hasAssertions();

      writeFileSync(path.join(root, "tsconfig.json"), "{}");
      tracedProjectsService.tracesRoot.mockReturnValue(isTraced);

      await expect(measure(["."])).resolves.toMatchObject(expected);
      expect(tracedProjectsService.tracesRoot.mock.lastCall?.[0]).toMatchObject(
        {
          configuration: { excludeFrom: [path.join(root, ".ignore")] },
          projectConfigurationRoot: root,
          workspaceRoot: root,
        },
      );
    },
  );

  it.each([
    { directory: "./packages/moved/", side: "before", what: "its new folder" },
    { directory: "packages/example", side: "before", what: "its old folder" },
    { directory: "packages/example/", side: "after", what: "a slash after it" },
  ] as const)(
    "measures a moved project named by $what, on the side $side",
    async ({ directory, side }) => {
      expect.hasAssertions();

      const after = createTemporaryDirectory("side-measurement-after");

      await expect(
        measure([directory], {
          configurationRoot: after,
          projectMoves:
            side === "before" ? [["packages/example", "packages/moved"]] : [],
          side,
        }),
      ).resolves.toMatchObject({ absent: [] });
      expect(
        callidescopeService.measure.mock.lastCall?.[0].directories,
      ).toStrictEqual(["packages/example"]);
    },
  );

  it("measures no project that left the folder a new one is in", async () => {
    expect.hasAssertions();

    await expect(
      measure(["packages/example"], {
        projectMoves: [["packages/example", "packages/moved"]],
      }),
    ).resolves.toMatchObject({ absent: ["packages/example"] });
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  it("measures nothing when no directory asked for holds a project", async () => {
    expect.hasAssertions();

    await expect(measure(["packages/gone"])).resolves.toMatchObject({
      absent: ["packages/gone"],
      callStacks: { callables: [] },
    });
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  it.each([
    { directory: "packages/example", measured: 1 },
    { directory: "packages/gone", measured: 0 },
  ])(
    "measures the configured $directory when the request names none",
    async ({ directory, measured }) => {
      expect.hasAssertions();

      configurationService.loadConfigurationFile.mockResolvedValue(
        createMock<LoadedCallidescopeConfiguration>({
          configuration: {
            directories: [directory],
            excludeFrom: [],
            projectTsconfigPath: "tsconfig.json",
          },
        }),
      );

      await measure([]);

      expect(callidescopeService.measure).toHaveBeenCalledTimes(measured);
      expect(configurationService.resolveDirectories).toHaveBeenCalledWith({
        configured: [directory],
        named: [],
      });
      expect(
        callidescopeService.measure.mock.lastCall?.[0].directories,
      ).toStrictEqual(measured === 1 ? [directory] : undefined);
    },
  );

  it.each([
    {
      thrown: (): unknown => new Error(`Could not read ${root}/packages/a`),
    },
    { thrown: (): unknown => "Could not read packages/a" },
  ])(
    "sends back why a side could not be read, told from its root",
    async ({ thrown }) => {
      expect.hasAssertions();

      callidescopeService.measure.mockRejectedValue(thrown());

      await expect(measure([])).resolves.toStrictEqual({
        failure: "Could not read packages/a",
      });
    },
  );

  it("sends back why the configuration could not be read, not a stack trace", async () => {
    expect.hasAssertions();

    configurationService.loadConfigurationFile.mockRejectedValue(
      new Error(`Configuration file not found: ${root}/gone.config.ts`),
    );

    await expect(measure([])).resolves.toStrictEqual({
      failure: "Configuration file not found: gone.config.ts",
    });
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });
});
