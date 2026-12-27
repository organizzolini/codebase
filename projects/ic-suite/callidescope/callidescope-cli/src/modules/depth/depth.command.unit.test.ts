import {
  AddressLookupService,
  ProgramConfigurationError,
} from "@callidescope/core";
import {
  ConfigurationModule,
  ConfigurationService,
  flagResolutionError,
} from "@callidescope/input";
import { ProjectConfigurationFieldNotPermittedError } from "@callidescope/interface";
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

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DepthCommand } from "./depth.command";

import type { LocatedWorkspace, LocateOutcome } from "@callidescope/core";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";
import type { LoggerService } from "@codebase/observability";
import type { CapturedOutput } from "@codebase/testing";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** The workspace configuration every run must be pointed at with `--config`. */
const CONFIGURATION_PATH = "callidescope.config.ts";

/** A resolved configuration with the defaults these tests assume. */
function buildConfiguration(): ResolvedCallidescopeConfiguration {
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
      maximumCallableBreadth: undefined,
      maximumCallableDepth: 6,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    },
    testFolders: ["testing"],
    write: {
      json: undefined,
      markdown: undefined,
      mermaid: undefined,
    },
  };
}

/** An empty located outcome, for tests that only care about the resolution. */
function buildLocated(): LocateOutcome {
  return {
    callablesById: new Map(),
    graph: {
      calleeIdsByCaller: new Map(),
      callerIdsByCallee: new Map(),
      edges: [],
      unresolvedCallerIds: new Set(),
      unresolvedCalls: [],
    },
    startingProjectRoots: new Map(),
  };
}

/** What the command is built from in every test that builds it. */
const COMMAND_MODULE: TestingModuleOptions = {
  imports: [ConfigurationModule],
  mocks: [AddressLookupService],
};

describe(DepthCommand, () => {
  let addressLookupService: ReturnType<typeof createMock<AddressLookupService>>;
  let command: DepthCommand;
  let output: CapturedOutput;
  let exitCode: ReturnType<typeof captureExitCode>;
  let configurationService: ConfigurationService;
  let logger: ReturnType<typeof createMock<LoggerService>>;

  beforeAll(async () => {
    const { module } = await buildTestingModule(DepthCommand, COMMAND_MODULE);

    configurationService = await module.resolve(ConfigurationService);
  });

  const originalIsTty = process.stdin.isTTY;

  beforeEach(() => {
    addressLookupService = createMock<AddressLookupService>();
    logger = createMock<LoggerService>();
    // Not a terminal by default, so a test that does not opt into prompting
    // exercises the refusal a scripted run gets.
    process.stdin.isTTY = false;

    command = new DepthCommand(
      addressLookupService,
      configurationService,
      logger,
    );

    output = captureOutput();
    exitCode = captureExitCode();
  });

  afterEach(() => {
    process.stdin.isTTY = originalIsTty;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DepthCommand, COMMAND_MODULE);

    expect(instance).toBeInstanceOf(DepthCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(DepthCommand, COMMAND_MODULE);
  });

  // 🎛️ Option parsing

  it("delegates option parsing to the shared parsing service", () => {
    expect(command.parseAddresses("a.ts#A.b, b.ts#B.c")).toStrictEqual([
      "a.ts#A.b",
      "b.ts#B.c",
    ]);
    expect(command.parseFormat("json")).toBe("json");
    expect(command.parseDirectories("alpha,beta")).toStrictEqual([
      "alpha",
      "beta",
    ]);
    expect(command.parseConfig("callidescope.config.ts")).toBe(
      "callidescope.config.ts",
    );
  });

  it.each([
    "parseEntryPointAddresses",
    "parseEntryPointDecorators",
    "parseExclude",
    "parseExcludeCallees",
  ] as const)("splits %s on commas", (method) => {
    expect(command[method]("alpha, beta")).toStrictEqual(["alpha", "beta"]);
  });

  it.each([
    ["parseIncludeExports", "false"],
    ["parseIncludeOrphans", "false"],
    ["parseIncludeTests", "true"],
  ] as const)("passes %s through unchanged", (method, value) => {
    expect(command[method](value)).toBe(value);
  });

  // 🏃 Running

  it("rejects a run with no addresses it could ask for", async () => {
    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(addressLookupService.renderDepth).not.toHaveBeenCalled();
  });

  // A positional argument is no longer read at all, so one passed out of
  // habit must not quietly stand in for the flag.
  it("ignores a positional argument, asking for the flag instead", async () => {
    await command.run(["a.ts#Foo.bar"], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(addressLookupService.renderDepth).not.toHaveBeenCalled();
  });

  it("rejects a run whose address could not be resolved", async () => {
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace: {
        configuration: buildConfiguration(),
        format: "markdown",
        located: buildLocated(),
        workspaceRoot: "/workspace",
      },
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: true,
      rejection: { kind: "command-line", reasons: ["No callable matches it."] },
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
    });

    expect(exitCode()).toBe(1);
    expect(output.stdout()).toBe("");
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔬 Rejected a callable address",
      undefined,
      { problems: ["No callable matches it."] },
    );
  });

  it("prints the report the lookup rendered for the located workspace", async () => {
    const located = buildLocated();
    const workspace = {
      configuration: buildConfiguration(),
      format: "markdown" as const,
      located,
      workspaceRoot: "/workspace",
    };

    addressLookupService.locate.mockResolvedValue({ failed: false, workspace });
    addressLookupService.renderDepth.mockReturnValue({
      failed: false,
      report: "rendered depth\n",
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
    });

    expect(addressLookupService.renderDepth).toHaveBeenCalledExactlyOnceWith({
      addresses: ["a.ts#Foo.bar"],
      workspace,
    });
    expect(output.stdout()).toBe("rendered depth\n");
    expect(exitCode()).toBeUndefined();
  });

  // 🗣️ Prompting

  it("prompts for the addresses when the flag is missing", async () => {
    process.stdin.isTTY = true;
    vi.spyOn(
      configurationService,
      "promptForAutocompleteMultiselect",
    ).mockResolvedValue(["a.ts#Foo.bar"]);
    addressLookupService.listAddresses.mockReturnValue([
      "a.ts#Foo.bar",
      "b.ts#Bar.baz",
    ]);
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace: {
        configuration: buildConfiguration(),
        format: "markdown",
        located: buildLocated(),
        workspaceRoot: "/workspace",
      },
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: false,
      report: "",
    });

    // A format is passed explicitly so this test exercises only the address
    // prompt, not the separate format prompt that would otherwise also run.
    await command.run([], { config: CONFIGURATION_PATH, format: "markdown" });

    // The list it completes against is what the one trace found, so the
    // caller picks a callable that provably exists.
    expect(
      configurationService.promptForAutocompleteMultiselect,
    ).toHaveBeenCalledWith({
      message: "Which callables? (file#qualified-name)",
      subject:
        'At least one callable address, as in "depth --addresses src/foo.service.ts#FooService.bar"',
      suggestions: ["a.ts#Foo.bar", "b.ts#Bar.baz"],
    });
    expect(addressLookupService.renderDepth).toHaveBeenCalledWith({
      addresses: ["a.ts#Foo.bar"],
      workspace: expect.objectContaining({
        workspaceRoot: "/workspace",
      }) as LocatedWorkspace,
    });
  });

  it("does not prompt for the addresses when the flag was given", async () => {
    process.stdin.isTTY = true;
    vi.spyOn(configurationService, "promptForAutocompleteMultiselect");
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace: {
        configuration: buildConfiguration(),
        format: "markdown",
        located: buildLocated(),
        workspaceRoot: "/workspace",
      },
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: false,
      report: "",
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
      format: "markdown",
    });

    expect(
      configurationService.promptForAutocompleteMultiselect,
    ).not.toHaveBeenCalled();
  });

  it("prompts for a format when it was left off, at a terminal", async () => {
    process.stdin.isTTY = true;
    vi.spyOn(configurationService, "promptForSelect").mockResolvedValue("json");
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace: {
        configuration: buildConfiguration(),
        format: "markdown",
        located: buildLocated(),
        workspaceRoot: "/workspace",
      },
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: false,
      report: "",
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
    });

    expect(configurationService.promptForSelect).toHaveBeenCalledWith({
      choices: ["markdown", "mermaid", "json"],
      message: "Which output format?",
      subject: "An output format (--format)",
    });
    // The prompted format reaches the trace, which reads the configuration
    // it scopes the run with, alongside the addresses it was given.
    expect(addressLookupService.locate).toHaveBeenCalledWith(
      {
        addresses: ["a.ts#Foo.bar"],
        config: CONFIGURATION_PATH,
        format: "json",
      },
      process.cwd(),
    );
  });

  it("does not prompt for a format that was already given", async () => {
    process.stdin.isTTY = true;
    vi.spyOn(configurationService, "promptForSelect");
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace: {
        configuration: buildConfiguration(),
        format: "markdown",
        located: buildLocated(),
        workspaceRoot: "/workspace",
      },
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: false,
      report: "",
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
      format: "mermaid",
    });

    expect(configurationService.promptForSelect).not.toHaveBeenCalled();
  });

  // A genuine failure keeps its stack rather than being reported to the
  // reader as a command line they mistyped.
  it("lets a failure that is not a refused command line propagate", async () => {
    addressLookupService.locate.mockRejectedValue(new Error("Trace failed."));

    await expect(
      command.run([], {
        addresses: ["a.ts#Foo.bar"],
        config: CONFIGURATION_PATH,
        format: "markdown",
      }),
    ).rejects.toThrow("Trace failed.");
  });

  // A lookup resolves its flags before it traces, and `prepareLookup` throws
  // rather than returning a half-prepared lookup — so the refusal an
  // unrecognized `--format` earns has to reach the reader as a rejected
  // command line under the same headline the workspace run prints.
  // cspell:ignore markdwon
  it("reports a refused command line instead of crashing", async () => {
    const error = flagResolutionError([
      '--format does not accept "markdwon". It takes one of "markdown", "mermaid", "json".',
    ]);

    addressLookupService.locate.mockResolvedValue({
      failed: true,
      rejection: { kind: "command-line", reasons: [error.message] },
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
      format: "markdwon",
    });

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔬 Rejected the command line",
      undefined,
      { reason: error.message },
    );
    expect(exitCode()).toBe(1);
    expect(output.stdout()).toBe("");
  });

  // A configuration file that is not there is the reader's to fix, so the lookup
  // returns it as a rejection and it reaches them as a message, not a stack.
  it("reports a missing configuration file instead of crashing", async () => {
    addressLookupService.locate.mockResolvedValue({
      failed: true,
      rejection: {
        kind: "configuration",
        reasons: ["Configuration file not found: callidescope.config.ts"],
      },
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
      format: "markdown",
    });

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔬 Rejected a project configuration",
      undefined,
      { reason: "Configuration file not found: callidescope.config.ts" },
    );
    expect(exitCode()).toBe(1);
    expect(output.stdout()).toBe("");
  });

  // A lookup traces before it matches, so it loads the configuration of every
  // project it reaches — and a file somebody wrote is reported as such, under
  // the same headline a full trace prints, rather than as a crash.
  it("reports a refused project configuration instead of crashing", async () => {
    const error = new ProjectConfigurationFieldNotPermittedError({
      field: "excludeFrom",
      permittedFields:
        "entryPoints, exclude, limits, write.markdown, and write.mermaid",
      project: "packages/thing",
    });

    addressLookupService.locate.mockRejectedValue(error);

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
      format: "markdown",
    });

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔬 Rejected a project configuration",
      undefined,
      { reason: error.message },
    );
    expect(exitCode()).toBe(1);
    expect(output.stdout()).toBe("");
  });

  // A lookup traces before it matches, so it can reach a project whose
  // `tsconfig.json` is missing or will not parse — the same failure a
  // whole-workspace trace already reports under this headline, rather than
  // the raw stack `callidescope-cli.main.ts`'s handler would otherwise print.
  it("reports a project it could not read instead of crashing", async () => {
    const error = new ProgramConfigurationError({
      configurationPath: "packages/broken/tsconfig.json",
      messages: ["missing"],
    });

    addressLookupService.locate.mockRejectedValue(error);

    await command.run([], {
      addresses: ["a.ts#Foo.bar"],
      config: CONFIGURATION_PATH,
      format: "markdown",
    });

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔬 Rejected a project it could not read",
      undefined,
      { reason: error.message },
    );
    expect(exitCode()).toBe(1);
    expect(output.stdout()).toBe("");
  });

  // 📚 Several addresses

  // Only an unmatched address is the reader's to fix: any other failure of the
  // lookup keeps its stack.
  it("lets a failure that is not an unmatched address propagate", async () => {
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace: {
        configuration: buildConfiguration(),
        format: "markdown",
        located: buildLocated(),
        workspaceRoot: "/workspace",
      },
    });
    addressLookupService.renderDepth.mockImplementation(() => {
      throw new Error("Render failed.");
    });

    await expect(
      command.run([], {
        addresses: ["a.ts#Foo.bar"],
        config: CONFIGURATION_PATH,
        format: "markdown",
      }),
    ).rejects.toThrow("Render failed.");
  });

  it("renders every address it was given together", async () => {
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace: {
        configuration: buildConfiguration(),
        format: "markdown",
        located: buildLocated(),
        workspaceRoot: "/workspace",
      },
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: false,
      report: "two reports\n",
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar", "b.ts#Bar.baz"],
      config: CONFIGURATION_PATH,
      format: "markdown",
    });

    expect(
      addressLookupService.renderDepth.mock.calls[0]?.[0].addresses,
    ).toStrictEqual(["a.ts#Foo.bar", "b.ts#Bar.baz"]);
    expect(output.stdout()).toBe("two reports\n");
    expect(exitCode()).toBeUndefined();
  });

  // All or nothing: half a report under an exit code that says the run
  // succeeded for the addresses it did understand is worse than no report.
  it("prints nothing when any one of several addresses does not resolve", async () => {
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace: {
        configuration: buildConfiguration(),
        format: "markdown",
        located: buildLocated(),
        workspaceRoot: "/workspace",
      },
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: true,
      rejection: { kind: "command-line", reasons: ["No callable matches it."] },
    });

    await command.run([], {
      addresses: ["a.ts#Foo.bar", "b.ts#Nope.nope"],
      config: CONFIGURATION_PATH,
      format: "markdown",
    });

    expect(exitCode()).toBe(1);
    expect(output.stdout()).toBe("");
  });
});
