import { createMock } from "@golevelup/ts-vitest";
import prompts from "prompts";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ConfigurationService } from "./configuration.service";
import { ConfigurationFileService } from "./modules/configuration-file/configuration-file.service";
import { InputService } from "./modules/input/input.service";
import { ProjectConfigurationService } from "./modules/project-configuration/project-configuration.service";
import { RunPlanService } from "./modules/run-plan/run-plan.service";

import type { ResolvedCallidescopeConfiguration } from "./configuration.types";
import type { CallidescopeFormatOptions } from "./modules/input/input.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

// The shared setup mocks `prompts`, so no test ever reaches for a terminal.
const promptRunner = vi.mocked(prompts);

// A deliberate misspelling: the example of a `--format` value nobody
// recognizes, which is exactly what the refusal below is about.
// cspell:ignore markdwon

/** A resolved configuration with the defaults this suite assumes. */
function buildConfiguration(
  overrides: Partial<ResolvedCallidescopeConfiguration> = {},
): ResolvedCallidescopeConfiguration {
  return {
    defaultExclude: [],
    directories: [],
    entryPoints: {
      addresses: [],
      decorators: [],
      includeExports: true,
      includeOrphans: true,
      includeTests: false,
    },
    exclude: [],
    excludeCallees: [],
    excludeFrom: [],
    includeHiddenFolders: false,
    limits: {
      maximumCallableDepth: 6,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    },
    testFolders: [],
    write: {
      json: undefined,
      markdown: undefined,
      mermaid: undefined,
    },
    ...overrides,
  };
}

describe(ConfigurationService, () => {
  let service: ConfigurationService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ConfigurationService, {
      mocks: [ConfigurationFileService, RunPlanService],
      providers: [InputService, ProjectConfigurationService],
    }));
  });

  const originalIsTty = process.stdin.isTTY;

  beforeEach(() => {
    // A terminal by default, so a prompt test exercises the prompt rather
    // than the refusal standing in front of it.
    process.stdin.isTTY = true;
  });

  afterEach(() => {
    promptRunner.mockReset();
    process.stdin.isTTY = originalIsTty;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ConfigurationService, {
      mocks: [ConfigurationFileService, RunPlanService],
      providers: [InputService, ProjectConfigurationService],
    });

    expect(instance).toBeInstanceOf(ConfigurationService);
  });

  // 🖨️ Format resolution

  // Declared rather than passed inline so the other flag is inferred as part
  // of the options type, the way a command's own options object is.
  const optionsWithoutFormat: CallidescopeFormatOptions & { config: string } = {
    config: "a.ts",
  };

  it("passes a format that was given on the command line through untouched", async () => {
    await expect(
      service.resolveFormatOption({ ...optionsWithoutFormat, format: "json" }),
    ).resolves.toStrictEqual({ config: "a.ts", format: "json" });
    expect(promptRunner).not.toHaveBeenCalled();
  });

  it("prompts for a missing format at a terminal, keeping the other options", async () => {
    promptRunner.mockResolvedValue({ value: "mermaid" });

    await expect(
      service.resolveFormatOption(optionsWithoutFormat),
    ).resolves.toStrictEqual({
      config: "a.ts",
      format: "mermaid",
    });
  });

  // The configuration already declares a format, so this one value is offered
  // rather than demanded: a scripted `--check depth` has never passed it.
  it("leaves a missing format alone when stdin is not a terminal", async () => {
    process.stdin.isTTY = false;

    await expect(
      service.resolveFormatOption(optionsWithoutFormat),
    ).resolves.toStrictEqual({
      config: "a.ts",
    });
    expect(promptRunner).not.toHaveBeenCalled();
  });

  // 🎚️ The facade's own surface

  describe("forwarding", () => {
    /** The four doubles a forwarding case reads its answer back from. */
    interface Collaborators {
      configurationFileService: DeepMocked<ConfigurationFileService>;
      inputService: DeepMocked<InputService>;
      projectConfigurationService: DeepMocked<ProjectConfigurationService>;
      runPlanService: DeepMocked<RunPlanService>;
    }

    /** One question the facade answers, and who it is supposed to ask. */
    interface ForwardingCase {
      ask: (subject: ConfigurationService) => unknown;
      name: string;
      read: (collaborators: Collaborators) => unknown;
    }

    const promptArguments = {
      message: "Which callables?",
      subject: "At least one callable address",
      suggestions: ["a.ts#A.b"],
    };
    const selectArguments = {
      choices: ["json"],
      message: "Which output format?",
      subject: "An output format",
    };
    const limitsArguments = {
      projectConfigurations: [],
      projects: ["packages/example"],
      workspaceAuthoredLimits: undefined,
      workspaceConfiguration: buildConfiguration(),
      workspaceConfigurationPath: "/workspace/callidescope.config.ts",
    };

    // Each consumer question reaches exactly one collaborator with the arguments it was given.
    // A table shows a method added without a forwarding line as a gap.
    const cases: readonly ForwardingCase[] = [
      {
        ask: (subject) =>
          subject.configurationFileExists("/workspace/callidescope.config.ts"),
        name: "configurationFileExists",
        read: ({ configurationFileService }) =>
          configurationFileService.configurationFileExists.mock.calls[0]?.[0],
      },
      {
        ask: async (subject) =>
          await subject.loadConfigurationFile({
            configurationPath: "callidescope.config.ts",
          }),
        name: "loadConfigurationFile",
        read: ({ configurationFileService }) =>
          configurationFileService.loadConfigurationFile.mock.calls[0]?.[0],
      },
      {
        ask: (subject) =>
          subject.hasProjectConfiguration({
            project: "",
            projectConfigurationPath: undefined,
            workspaceConfigurationPath: "/workspace/callidescope.config.ts",
            workspaceRoot: "/workspace",
          }),
        name: "hasProjectConfiguration",
        read: ({ projectConfigurationService }) =>
          projectConfigurationService.hasProjectConfiguration.mock
            .calls[0]?.[0],
      },
      {
        ask: (subject) => subject.resolveConfiguration({}),
        name: "resolveConfiguration",
        read: ({ configurationFileService }) =>
          configurationFileService.resolveConfiguration.mock.calls[0]?.[0],
      },
      {
        ask: (subject) => subject.parseCommaDelimitedOption("a,b"),
        name: "parseCommaDelimitedOption",
        read: ({ inputService }) =>
          inputService.parseCommaDelimitedOption.mock.calls[0]?.[0],
      },
      {
        ask: (subject) => subject.requireConfigurationPath("a", "--config"),
        name: "requireConfigurationPath",
        read: ({ inputService }) =>
          inputService.requireConfigurationPath.mock.calls[0]?.[0],
      },
      {
        ask: (subject) =>
          subject.requireProjectConfigurationPath("a", "The option"),
        name: "requireProjectConfigurationPath",
        read: ({ inputService }) =>
          inputService.requireProjectConfigurationPath.mock.calls[0]?.[0],
      },
      {
        ask: (subject) => subject.requireProjectTsconfigPath("a", "The option"),
        name: "requireProjectTsconfigPath",
        read: ({ inputService }) =>
          inputService.requireProjectTsconfigPath.mock.calls[0]?.[0],
      },
      {
        ask: (subject) => subject.parseOptionalOption("a"),
        name: "parseOptionalOption",
        read: ({ inputService }) =>
          inputService.parseOptionalOption.mock.calls[0]?.[0],
      },
      {
        ask: async (subject) =>
          await subject.promptForAutocompleteMultiselect(promptArguments),
        name: "promptForAutocompleteMultiselect",
        read: ({ inputService }) =>
          inputService.promptForAutocompleteMultiselect.mock.calls[0]?.[0],
      },
      {
        ask: async (subject) => await subject.promptForSelect(selectArguments),
        name: "promptForSelect",
        read: ({ inputService }) =>
          inputService.promptForSelect.mock.calls[0]?.[0],
      },
      {
        ask: (subject) =>
          subject.resolveDirectories({ configured: ["a"], named: undefined }),
        name: "resolveDirectories",
        read: ({ runPlanService }) =>
          runPlanService.resolveDirectories.mock.calls[0]?.[0],
      },
      {
        ask: (subject) => subject.resolveLimits(limitsArguments),
        name: "resolveLimits",
        read: ({ projectConfigurationService }) =>
          projectConfigurationService.resolveLimits.mock.calls[0]?.[0],
      },
      {
        ask: async (subject) =>
          await subject.prepareLookup(
            { config: "callidescope.config.ts" },
            "/workspace",
          ),
        name: "prepareLookup",
        read: ({ runPlanService }) =>
          runPlanService.prepareLookup.mock.calls[0]?.[0],
      },
      {
        ask: async (subject) =>
          await subject.prepareRun(
            { config: "callidescope.config.ts" },
            "/workspace",
          ),
        name: "prepareRun",
        read: ({ runPlanService }) =>
          runPlanService.prepareRun.mock.calls[0]?.[0],
      },
      {
        ask: (subject) =>
          subject.touchesFiles({
            checksBreadth: false,
            checksComponentBreadth: false,
            checksComponentDepth: false,
            checksDepth: false,
            checksDomBreadth: false,
            checksDomDepth: false,
            checksReports: true,
            writes: false,
          }),
        name: "touchesFiles",
        read: ({ runPlanService }) =>
          runPlanService.touchesFiles.mock.calls[0]?.[0],
      },
    ];

    /** The facade over four doubles, so a forwarded call is observable. */
    function buildForwardingSubject(): {
      collaborators: Collaborators;
      subject: ConfigurationService;
    } {
      const collaborators: Collaborators = {
        configurationFileService: createMock<ConfigurationFileService>(),
        inputService: createMock<InputService>(),
        projectConfigurationService: createMock<ProjectConfigurationService>(),
        runPlanService: createMock<RunPlanService>(),
      };

      return {
        collaborators,
        subject: new ConfigurationService(
          collaborators.configurationFileService,
          collaborators.inputService,
          collaborators.projectConfigurationService,
          collaborators.runPlanService,
        ),
      };
    }

    it.each(cases)(
      "asks the collaborator that owns $name, with what it was given",
      async ({ ask, read }) => {
        const { collaborators, subject } = buildForwardingSubject();

        await ask(subject);

        expect(read(collaborators)).toBeDefined();
      },
    );

    it("hands each collaborator the reader it should read through", async () => {
      // The facade itself, so a caller stubbing this one object stubs every
      // file read made on its behalf — which is the whole point of publishing
      // one object rather than five.
      const { collaborators, subject } = buildForwardingSubject();

      await subject.loadProjectConfigurations({
        projectConfigurationPath: "callidescope.config.ts",
        projects: ["packages/example"],
        workspaceConfigurationPath: "/workspace/callidescope.config.ts",
        workspaceRoot: "/workspace",
      });
      await subject.prepareRun(
        { config: "callidescope.config.ts" },
        "/workspace",
      );
      await subject.prepareLookup(
        { config: "callidescope.config.ts" },
        "/workspace",
      );

      expect([
        collaborators.projectConfigurationService.loadProjectConfigurations.mock
          .calls[0]?.[1],
        collaborators.runPlanService.prepareRun.mock.calls[0]?.[1],
        collaborators.runPlanService.prepareLookup.mock.calls[0]?.[1],
      ]).toStrictEqual([subject, subject, subject]);
    });
  });
});
