import { AddressLookupService } from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { createMock } from "@golevelup/ts-vitest";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "../options/options.service";
import { PluginService } from "../plugin/plugin.service";
import { ScopeService } from "../scope/scope.service";

import { AddressService } from "./address.service";

import type { ResolvedTraceScope } from "../plugin/plugin.types";
import type { LocatedWorkspace } from "@callidescope/core";
import type { CapturedOutput } from "@codebase/testing";
import type { ExecutorContext } from "@nx/devkit";
import type { MockInstance } from "vitest";

/** The workspace configuration every run must name. */
const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

/** The address every test looks up. */
const ADDRESS = "src/foo.service.ts#FooService.bar";

/** An executor context for a run against one project, or against none. */
function buildContext(projectName?: string): ExecutorContext {
  return {
    cwd: "/workspace",
    isVerbose: false,
    nxJsonConfiguration: {},
    projectGraph: { dependencies: {}, nodes: {} },
    projectsConfigurations: { projects: {}, version: 2 },
    root: "/workspace",
    ...(projectName === undefined ? {} : { projectName }),
  };
}

/** A resolved scope with nothing refused. */
function buildScope(
  overrides: Partial<ResolvedTraceScope> = {},
): ResolvedTraceScope {
  return {
    directories: ["packages/alpha"],
    knownNames: ["alpha"],
    knownTags: ["type:package"],
    projectNames: ["alpha"],
    selectedDirectories: ["packages/alpha"],
    unknownNames: [],
    unmatchedTags: [],
    ...overrides,
  };
}

describe(AddressService, () => {
  let addressLookupService: ReturnType<typeof createMock<AddressLookupService>>;
  let pluginService: ReturnType<typeof createMock<PluginService>>;
  let service: AddressService;
  let workspace: LocatedWorkspace;

  beforeAll(async () => {
    addressLookupService = createMock<AddressLookupService>();
    pluginService = createMock<PluginService>();

    ({ instance: service } = await buildTestingModule(AddressService, {
      providers: [
        { provide: AddressLookupService, useValue: addressLookupService },
        { provide: PluginService, useValue: pluginService },
        {
          provide: ConfigurationService,
          useValue: createMock<ConfigurationService>({
            requireConfigurationPath: (path: string | undefined): string =>
              path ?? "",
          }),
        },
        OptionsService,
        ScopeService,
      ],
    }));
  });

  beforeEach(() => {
    workspace = createMock<LocatedWorkspace>();
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace,
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: false,
      report: "# Depth",
    });
    addressLookupService.renderBreadth.mockReturnValue({
      failed: false,
      report: "# Breadth",
    });
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(AddressService, {
      mocks: [AddressLookupService, OptionsService, ScopeService],
    });

    expect(instance).toBeInstanceOf(AddressService);
  });

  it("traces the directories it was given from the workspace root, never prompting", async () => {
    expect.hasAssertions();

    await service.runDepth({
      addresses: [ADDRESS],
      configurationPath: CONFIGURATION_PATH,
      directories: ["packages/alpha"],
      workspaceRoot: "/workspace",
    });

    // A task runner has nobody to prompt. Nothing here has to ask it not to:
    // the plugin drives the lookup service directly rather than through a
    // command, and every value that command would prompt for is passed.
    expect(addressLookupService.locate).toHaveBeenCalledWith(
      { config: CONFIGURATION_PATH, directories: ["packages/alpha"] },
      "/workspace",
    );
  });

  it("passes a configuration path and format through to the lookup", async () => {
    expect.hasAssertions();

    await service.runDepth({
      addresses: [ADDRESS],
      configurationPath: "elsewhere.ts",
      directories: ["packages/alpha"],
      format: "json",
      workspaceRoot: "/workspace",
    });

    expect(addressLookupService.locate).toHaveBeenCalledWith(
      {
        config: "elsewhere.ts",
        directories: ["packages/alpha"],
        format: "json",
      },
      "/workspace",
    );
  });

  describe.each([
    ["runDepth", "renderDepth", "# Depth"],
    ["runBreadth", "renderBreadth", "# Breadth"],
  ] as const)("%s", (run, render, report) => {
    it("renders every address it was given as one report from one trace", async () => {
      expect.hasAssertions();

      const addresses = [ADDRESS, "packages/beta/src/b.service.ts#B.c"];

      await expect(
        service[run]({
          addresses,
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toStrictEqual({ ok: true, report });
      expect(addressLookupService.locate).toHaveBeenCalledTimes(1);
      expect(addressLookupService[render]).toHaveBeenCalledExactlyOnceWith({
        addresses,
        workspace,
      });
    });

    // Returned rather than thrown or logged: the executor's product is what
    // it writes, and a reader wants every reason where the report would be.
    it("reports every address that failed, in the place of the report", async () => {
      expect.hasAssertions();

      addressLookupService[render].mockReturnValue({
        failed: true,
        rejection: {
          kind: "command-line",
          reasons: ["First is ambiguous.", "Second matches nothing."],
        },
      });

      await expect(
        service[run]({
          addresses: [ADDRESS, "nope.ts#Nope.nope"],
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toStrictEqual({
        ok: false,
        report: "First is ambiguous.\nSecond matches nothing.",
      });
    });

    // A missing configuration file used to escape as an error with a stack.
    it("reports a refused lookup in the place of the report, tracing nothing", async () => {
      expect.hasAssertions();

      addressLookupService.locate.mockResolvedValue({
        failed: true,
        rejection: {
          kind: "configuration",
          reasons: ["Configuration file not found: missing.ts"],
        },
      });

      await expect(
        service[run]({
          addresses: [ADDRESS],
          configurationPath: "missing.ts",
          directories: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toStrictEqual({
        ok: false,
        report: "Configuration file not found: missing.ts",
      });
      expect(addressLookupService[render]).not.toHaveBeenCalled();
    });

    it("lets a failure that is not an unmatched address propagate", async () => {
      expect.hasAssertions();

      addressLookupService[render].mockImplementation(() => {
        throw new Error("Render failed.");
      });

      await expect(
        service[run]({
          addresses: [ADDRESS],
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).rejects.toThrow("Render failed.");
    });
  });

  describe("runExecutor", () => {
    let output: CapturedOutput;
    let runBreadth: MockInstance<AddressService["runBreadth"]>;
    let runDepth: MockInstance<AddressService["runDepth"]>;

    beforeEach(() => {
      vi.clearAllMocks();
      pluginService.resolveTraceScope.mockResolvedValue(buildScope());
      pluginService.describeRefusedScope.mockReturnValue(
        "Unknown Nx projects.",
      );
      runDepth = vi
        .spyOn(service, "runDepth")
        .mockResolvedValue({ ok: true, report: "# Depth" });
      runBreadth = vi
        .spyOn(service, "runBreadth")
        .mockResolvedValue({ ok: true, report: "# Breadth" });
      output = captureOutput();
    });

    afterEach(() => {
      runBreadth.mockRestore();
      runDepth.mockRestore();
    });

    it.each([
      ["depth", "# Depth"],
      ["breadth", "# Breadth"],
    ] as const)(
      "runs the %s lookup and prints its report",
      async (kind, report) => {
        expect.hasAssertions();

        await expect(
          service.runExecutor({
            context: buildContext("alpha"),
            kind,
            options: {
              addresses: [ADDRESS],
              configuration: CONFIGURATION_PATH,
            },
          }),
        ).resolves.toStrictEqual({ success: true });
        expect(output.stdout()).toBe(`${report}\n`);
      },
    );

    it("resolves the addresses against the project and its dependencies", async () => {
      expect.hasAssertions();

      await service.runExecutor({
        context: buildContext("alpha"),
        kind: "depth",
        options: { addresses: [ADDRESS], configuration: CONFIGURATION_PATH },
      });

      expect(pluginService.resolveTraceScope).toHaveBeenCalledWith({
        projectNames: ["alpha"],
        tags: [],
        withDependencies: true,
      });
      expect(runDepth).toHaveBeenCalledWith(
        expect.objectContaining({
          addresses: [ADDRESS],
          directories: ["packages/alpha"],
        }),
      );
    });

    it("prefers a named selection over the target's own project", async () => {
      expect.hasAssertions();

      await service.runExecutor({
        context: buildContext("alpha"),
        kind: "breadth",
        options: {
          addresses: [ADDRESS],
          configuration: CONFIGURATION_PATH,
          tags: ["type:package"],
        },
      });

      expect(pluginService.resolveTraceScope).toHaveBeenCalledWith(
        expect.objectContaining({ projectNames: [], tags: ["type:package"] }),
      );
    });

    it("passes a configuration path and a narrowed format through", async () => {
      expect.hasAssertions();

      await service.runExecutor({
        context: buildContext("alpha"),
        kind: "depth",
        options: {
          addresses: [ADDRESS],
          configuration: "elsewhere.ts",
          // Narrowed rather than trusted: a hand-written target bypasses the
          // executor's schema enum.
          format: "not-a-format",
        },
      });

      expect(runDepth).toHaveBeenCalledWith(
        expect.objectContaining({
          configurationPath: "/workspace/elsewhere.ts",
          format: undefined,
        }),
      );
    });

    it.each([
      ["no addresses", { configuration: CONFIGURATION_PATH }],
      [
        "an empty address list",
        { addresses: [], configuration: CONFIGURATION_PATH },
      ],
      [
        "nothing but a blank address",
        { addresses: [""], configuration: CONFIGURATION_PATH },
      ],
    ])("refuses a run with %s", async (_description, options) => {
      expect.hasAssertions();

      await expect(
        service.runExecutor({
          context: buildContext("alpha"),
          kind: "depth",
          options,
        }),
      ).rejects.toThrow("needs --addresses");
      expect(pluginService.resolveTraceScope).not.toHaveBeenCalled();
    });

    it("refuses a run with no project and no selection", async () => {
      expect.hasAssertions();

      await expect(
        service.runExecutor({
          context: buildContext(),
          kind: "depth",
          options: {
            addresses: [ADDRESS],
            configuration: CONFIGURATION_PATH,
          },
        }),
      ).rejects.toThrow("must be run against a project");
    });

    it("fails the task when the selection named something the workspace lacks", async () => {
      expect.hasAssertions();

      pluginService.resolveTraceScope.mockResolvedValue(
        buildScope({ unknownNames: ["absent"] }),
      );

      await expect(
        service.runExecutor({
          context: buildContext("alpha"),
          kind: "depth",
          options: {
            addresses: [ADDRESS],
            configuration: CONFIGURATION_PATH,
            projects: ["absent"],
          },
        }),
      ).rejects.toThrow("Unknown Nx projects.");
      expect(runDepth).not.toHaveBeenCalled();
    });

    it("prints the reason an address resolved to nothing, and fails", async () => {
      expect.hasAssertions();

      runDepth.mockResolvedValue({
        ok: false,
        report: "No callable matches it.",
      });

      await expect(
        service.runExecutor({
          context: buildContext("alpha"),
          kind: "depth",
          options: {
            addresses: [ADDRESS],
            configuration: CONFIGURATION_PATH,
          },
        }),
      ).resolves.toStrictEqual({ success: false });
      expect(output.stdout()).toBe("No callable matches it.\n");
    });
  });
});
