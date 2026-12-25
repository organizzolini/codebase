import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  ConfigurationModule,
  ConfigurationService,
  type LoadedCallidescopeConfiguration,
} from "@callidescope/input";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FileFilterService } from "../../../../../workspace/file-filter.service";
import { WorkspaceModule } from "../../../../../workspace/workspace.module";
import { WorkspaceService } from "../../../../../workspace/workspace.service";
import { CallidescopeModule } from "../../../../callidescope.module";
import { CallidescopeService } from "../../../../callidescope.service";

import { sideOutcomeSchema } from "./side-measurement.constants";
import { SideMeasurementService } from "./side-measurement.service";

import type { CallidescopeMeasurement } from "../../../../callidescope.types";
import type { SideOutcome } from "./side-measurement.types";

/** Call stacks of a project whose paths the ignore files and request name. */
const CALL_STACKS = {
  callables: [],
  entryPoints: [],
  projectNames: ["packages/example"],
  unreachedProjectNames: [],
};

/** A measurement, of which a side sends back only the call stacks. */
const MEASUREMENT = createMock<CallidescopeMeasurement>({
  callStacks: CALL_STACKS,
});

describe(SideMeasurementService, () => {
  const callidescopeService = createMock<CallidescopeService>();
  const configurationService = createMock<ConfigurationService>();
  const workspaceService = createMock<WorkspaceService>();
  let root: string;
  let measure: (directories: string[]) => Promise<SideOutcome>;

  beforeEach(async () => {
    const { instance } = await buildTestingModule(SideMeasurementService, {
      providers: [
        { provide: CallidescopeService, useValue: callidescopeService },
        { provide: ConfigurationService, useValue: configurationService },
        {
          provide: FileFilterService,
          useValue: createMock<FileFilterService>(),
        },
        { provide: WorkspaceService, useValue: workspaceService },
      ],
    });
    const service: SideMeasurementService = instance;
    root = createTemporaryDirectory("side-measurement");
    mkdirSync(path.join(root, "packages/example"), { recursive: true });
    writeFileSync(path.join(root, "packages/example/tsconfig.json"), "{}");
    callidescopeService.measure.mockReset().mockResolvedValue(MEASUREMENT);
    configurationService.loadConfigurationFile.mockResolvedValue(
      createMock<LoadedCallidescopeConfiguration>({
        configuration: {
          excludeFrom: [".ignore"],
          projectTsconfigPath: "tsconfig.json",
        },
      }),
    );
    measure = async (directories) => {
      const request = path.join(root, "request.json");
      const output = path.join(root, "output.json");
      writeFileSync(
        request,
        JSON.stringify({
          configurationPath: "/after/callidescope.config.ts",
          configurationRoot: root,
          directories,
          workspaceRoot: root,
        }),
      );
      await service.measure([request, output]);

      return sideOutcomeSchema.parse(JSON.parse(readFileSync(output, "utf8")));
    };
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SideMeasurementService, {
      imports: [CallidescopeModule, ConfigurationModule, WorkspaceModule],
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
    });
    expect(callidescopeService.measure.mock.lastCall?.[0]).toMatchObject({
      configuration: { excludeFrom: [path.join(root, ".ignore")] },
      directories: ["packages/example"],
      projectConfigurationRoot: root,
    });
  });

  it("measures nothing when no directory asked for holds a project", async () => {
    expect.hasAssertions();

    await expect(measure(["packages/gone"])).resolves.toMatchObject({
      absent: ["packages/gone"],
      callStacks: { callables: [] },
    });
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  it("names each project that cannot be read alone, told from the root", async () => {
    expect.hasAssertions();

    workspaceService.discoverProjects.mockReturnValue(
      ["example", "other"].map((name) => ({
        configurationPath: path.join(root, name, "tsconfig.json"),
        hasPackageManifest: true,
        name,
        root: `packages/${name}`,
      })),
    );
    callidescopeService.measure.mockImplementation(async (args) =>
      args.directories.includes("packages/other")
        ? Promise.resolve(MEASUREMENT)
        : Promise.reject(
            new Error(`cannot read ${root}/packages/example/tsconfig.json`),
          ),
    );

    await expect(measure([])).resolves.toStrictEqual({
      failures: [
        {
          directory: "packages/example",
          reason: "cannot read packages/example/tsconfig.json",
        },
      ],
    });
  });

  it("names a project whose run failed with what was no error, without a marker to look for", async () => {
    expect.hasAssertions();

    configurationService.loadConfigurationFile.mockResolvedValue(
      createMock<LoadedCallidescopeConfiguration>({
        configuration: { excludeFrom: [], projectTsconfigPath: undefined },
      }),
    );
    workspaceService.discoverProjects.mockReturnValue([]);
    callidescopeService.measure.mockRejectedValue("out of memory");

    await expect(measure(["packages/example"])).resolves.toStrictEqual({
      failures: [{ directory: "packages/example", reason: "out of memory" }],
    });
    await expect(measure([])).rejects.toBe("out of memory");
    expect(workspaceService.discoverProjects).toHaveBeenCalledWith(
      expect.objectContaining({ projectTsconfigPath: "" }),
    );
  });

  it("raises what failed a whole run that no project fails alone", async () => {
    expect.hasAssertions();

    callidescopeService.measure.mockRejectedValueOnce("out of memory");

    await expect(measure(["packages/example"])).rejects.toBe("out of memory");
  });
});
