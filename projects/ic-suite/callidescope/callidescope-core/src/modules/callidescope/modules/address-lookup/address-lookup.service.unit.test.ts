import { ConfigurationService } from "@callidescope/input";
import {
  ConfigurationFileNotFoundError,
  InputError,
} from "@callidescope/interface";
import { AddressReportService } from "@callidescope/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CallableAddressService } from "../../../callables/modules/callable-address/callable-address.service";
import { CallidescopeService } from "../../callidescope.service";
import { CallableBreadthService } from "../graph/modules/callable-breadth/callable-breadth.service";
import { CallableDepthService } from "../graph/modules/callable-depth/callable-depth.service";

import { AddressLookupService } from "./address-lookup.service";

import type { DiscoveredCallable } from "../../../callables/callables.types";
import type { LocateOutcome } from "../../callidescope.types";
import type { LocatedWorkspace } from "./address-lookup.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

/** Builds a resolved configuration with the defaults this suite assumes. */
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

/** Builds an empty located outcome, for tests that only care about the resolution. */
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

/** Locates a workspace, failing the test when the lookup was refused. */
async function locateWorkspace(
  service: AddressLookupService,
): Promise<LocatedWorkspace> {
  const located = await service.locate(
    { config: "callidescope.config.ts" },
    "/workspace",
  );

  if (located.failed) {
    throw new Error("the lookup was refused");
  }

  return located.workspace;
}

describe(AddressLookupService, () => {
  let addressReportService: ReturnType<typeof createMock<AddressReportService>>;
  let callableAddressService: ReturnType<
    typeof createMock<CallableAddressService>
  >;
  let callableBreadthService: ReturnType<
    typeof createMock<CallableBreadthService>
  >;
  let callableDepthService: ReturnType<typeof createMock<CallableDepthService>>;
  let callidescopeService: ReturnType<typeof createMock<CallidescopeService>>;
  let configurationService: ReturnType<typeof createMock<ConfigurationService>>;
  let service: AddressLookupService;

  beforeAll(async () => {
    addressReportService = createMock<AddressReportService>();
    callableAddressService = createMock<CallableAddressService>();
    callableBreadthService = createMock<CallableBreadthService>();
    callableDepthService = createMock<CallableDepthService>();
    callidescopeService = createMock<CallidescopeService>();
    configurationService = createMock<ConfigurationService>();

    ({ instance: service } = await buildTestingModule(AddressLookupService, {
      providers: [
        { provide: AddressReportService, useValue: addressReportService },
        { provide: CallableAddressService, useValue: callableAddressService },
        { provide: CallableBreadthService, useValue: callableBreadthService },
        { provide: CallableDepthService, useValue: callableDepthService },
        { provide: CallidescopeService, useValue: callidescopeService },
        { provide: ConfigurationService, useValue: configurationService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AddressLookupService, {
      mocks: [
        AddressReportService,
        CallableAddressService,
        CallableBreadthService,
        CallableDepthService,
        CallidescopeService,
        ConfigurationService,
      ],
    });

    expect(instance).toBeInstanceOf(AddressLookupService);
  });

  // 🔍 Looking up an address

  it("resolves the address against what a lookup located", async () => {
    const configuration = buildConfiguration();
    const located = buildLocated();

    configurationService.prepareLookup.mockResolvedValue({
      authoredLimits: undefined,
      configuration,
      configurationPath: "callidescope.config.ts",
      format: "markdown",
      workspaceRoot: "/workspace",
    });
    callidescopeService.locate.mockResolvedValue(located);
    callableAddressService.resolve.mockReturnValue({
      id: "a#0",
      kind: "resolved",
    });

    const workspace = await locateWorkspace(service);

    expect(workspace).toStrictEqual({
      configuration,
      format: "markdown",
      located,
      workspaceRoot: "/workspace",
    });
    expect(
      service.resolve({ address: "a.ts#Foo.bar", workspace }),
    ).toStrictEqual({
      id: "a#0",
      kind: "resolved",
    });
    expect(callableAddressService.resolve).toHaveBeenCalledWith({
      address: "a.ts#Foo.bar",
      callablesById: located.callablesById,
      workspaceRoot: "/workspace",
    });
  });

  it.each([
    [new InputError("--format is not supported."), "command-line"],
    [
      new ConfigurationFileNotFoundError("/workspace/missing.ts"),
      "configuration",
    ],
  ] as const)(
    "returns a %# rejection instead of throwing a refused lookup",
    async (error, kind) => {
      configurationService.prepareLookup.mockRejectedValue(error);

      await expect(
        service.locate({ config: "missing.ts" }, "/workspace"),
      ).resolves.toStrictEqual({
        failed: true,
        rejection: { kind, reasons: [error.message] },
      });
      expect(callidescopeService.locate).not.toHaveBeenCalled();
    },
  );

  it("still throws what is the tool's own fault while locating", async () => {
    configurationService.prepareLookup.mockRejectedValue(new TypeError("bug"));

    await expect(
      service.locate({ config: "a.ts" }, "/workspace"),
    ).rejects.toThrow(TypeError);
  });

  // One trace serves both the list a prompt completes against and the lookup
  // that follows it, so offering a choice never costs a second trace.
  it("lists every traced callable as an address, from one trace", async () => {
    const located = buildLocated();

    configurationService.prepareLookup.mockResolvedValue({
      authoredLimits: undefined,
      configuration: buildConfiguration(),
      configurationPath: "callidescope.config.ts",
      format: "markdown",
      workspaceRoot: "/workspace",
    });
    callidescopeService.locate.mockResolvedValue(located);
    callableAddressService.listAddresses.mockReturnValue(["a.ts#Foo.bar"]);

    const workspace = await locateWorkspace(service);

    expect(service.listAddresses(workspace)).toStrictEqual(["a.ts#Foo.bar"]);
    expect(
      callableAddressService.listAddresses,
    ).toHaveBeenCalledExactlyOnceWith(located.callablesById);
    expect(callidescopeService.locate).toHaveBeenCalledTimes(1);
  });

  // The scope is read off the resolved configuration rather than off the
  // options, because the flag and the configured list were already merged by
  // the one resolver that does that. Choosing between them a second time here
  // is how the two came to disagree.
  it("scopes the trace to the directories the resolved configuration names", async () => {
    configurationService.prepareLookup.mockResolvedValue({
      authoredLimits: undefined,
      configuration: { ...buildConfiguration(), directories: ["alpha"] },
      configurationPath: "callidescope.config.ts",
      format: "markdown",
      workspaceRoot: "/workspace",
    });
    callidescopeService.locate.mockResolvedValue(buildLocated());
    callableAddressService.resolve.mockReturnValue({ kind: "not-found" });

    await service.locate(
      {
        config: "callidescope.config.ts",
        directories: ["ignored-because-already-merged"],
      },
      "/workspace",
    );

    expect(
      callidescopeService.locate.mock.calls[0]?.[0].directories,
    ).toStrictEqual(["alpha"]);
  });

  // 🗣️ Describing a problem

  it("says nothing is wrong with a resolved address", () => {
    expect(
      service.describeProblem({
        address: "a.ts#Foo.bar",
        resolution: { id: "a#0", kind: "resolved" },
      }),
    ).toBeUndefined();
  });

  it("states an invalid address's own reason", () => {
    expect(
      service.describeProblem({
        address: "a.ts",
        resolution: { kind: "invalid", reason: "needs a '#'" },
      }),
    ).toBe("needs a '#'");
  });

  it("names the address when nothing matches it", () => {
    expect(
      service.describeProblem({
        address: "a.ts#Foo.bar",
        resolution: { kind: "not-found" },
      }),
    ).toContain("a.ts#Foo.bar");
  });

  // The candidates are rendered by `CallableAddressService`, so a reader is handed
  // the same addresses to paste back here as in the workspace run's own refusal.
  // What is asserted here is that this hands them on; what they say is
  // asserted where they are written.
  it("lists every candidate an ambiguous address matched", () => {
    const candidates = [
      { id: "a#0", location: { column: 1, filePath: "a.ts", line: 3 } },
      { id: "a#1", location: { column: 1, filePath: "a.ts", line: 8 } },
    ];

    callableAddressService.describeCandidates.mockReturnValue(
      `Candidates: a.ts#Foo.bar:3, a.ts#Foo.bar:8. Add ":<line>" to the address to pick one.`,
    );

    const problem = service.describeProblem({
      address: "a.ts#Foo.bar",
      resolution: { candidates, kind: "ambiguous" },
    });

    expect(problem).toBe(
      `"a.ts#Foo.bar" matches more than one declaration. Candidates: a.ts#Foo.bar:3, a.ts#Foo.bar:8. Add ":<line>" to the address to pick one.`,
    );
    expect(
      callableAddressService.describeCandidates,
    ).toHaveBeenCalledExactlyOnceWith({
      address: "a.ts#Foo.bar",
      candidates,
    });
  });

  // 🖨️ Rendering a report

  /** A workspace tracing the one callable the reports below are about. */
  function buildWorkspace(): LocatedWorkspace {
    const callable = createMock<DiscoveredCallable>({
      node: {
        displayName: "Foo.bar",
        location: { column: 1, filePath: "a.ts", line: 3 },
      },
    });

    return {
      configuration: buildConfiguration(),
      format: "json",
      located: {
        ...buildLocated(),
        callablesById: new Map([["a#0", callable]]),
      },
      workspaceRoot: "/workspace",
    };
  }

  it("renders every stack above and below each address in the resolved format", () => {
    const workspace = buildWorkspace();

    callableAddressService.resolve.mockReturnValue({
      id: "a#0",
      kind: "resolved",
    });
    const noStacks = { stacks: [], truncated: false };

    callableDepthService.buildDownwardStacks.mockReturnValue(noStacks);
    callableDepthService.buildUpwardStacks.mockReturnValue(noStacks);
    addressReportService.renderDepthReports.mockReturnValue("depth report");

    expect(
      service.renderDepth({ addresses: ["a.ts#Foo.bar"], workspace }),
    ).toStrictEqual({
      failed: false,
      report: "depth report",
    });
    expect(addressReportService.renderDepthReports).toHaveBeenCalledWith({
      format: "json",
      reports: [
        { address: "a.ts#Foo.bar", downward: noStacks, upward: noStacks },
      ],
    });
  });

  // All or nothing: a partial report would read as though the rest matched.
  it("names every address that matched nothing rather than rendering the rest", () => {
    callableAddressService.resolve.mockReturnValue({ kind: "not-found" });

    const depth = service.renderDepth({
      addresses: ["a.ts#One", "a.ts#Two"],
      workspace: buildWorkspace(),
    });
    const breadth = service.renderBreadth({
      addresses: ["a.ts#One", "a.ts#Two"],
      workspace: buildWorkspace(),
    });

    expect(depth).toStrictEqual({
      failed: true,
      rejection: {
        kind: "command-line",
        reasons: [
          'No callable matches "a.ts#One". Check the file path and the qualified name callidescope prints for it in a stack.',
          'No callable matches "a.ts#Two". Check the file path and the qualified name callidescope prints for it in a stack.',
        ],
      },
    });
    expect(breadth).toStrictEqual(depth);
    expect(addressReportService.renderDepthReports).not.toHaveBeenCalled();
  });

  // An unresolved address with nothing to say about it still has to reach the
  // reader as something rather than as `undefined`.
  it("explains an address that resolved to nothing without a stated problem", () => {
    callableAddressService.resolve.mockReturnValue({ kind: "not-found" });
    vi.spyOn(service, "describeProblem").mockReturnValue(undefined);

    expect(
      service.renderDepth({
        addresses: ["a.ts#Foo.bar"],
        workspace: buildWorkspace(),
      }),
    ).toStrictEqual({
      failed: true,
      rejection: {
        kind: "command-line",
        reasons: ['"a.ts#Foo.bar" resolved to nothing.'],
      },
    });
  });

  it("renders each address's direct callers and callees", () => {
    callableAddressService.resolve.mockReturnValue({
      id: "a#0",
      kind: "resolved",
    });
    callableBreadthService.describeDirectCalls.mockReturnValue({
      callees: [],
      callers: [],
    });
    addressReportService.renderBreadthReports.mockReturnValue("breadth report");

    expect(
      service.renderBreadth({
        addresses: ["a.ts#Foo.bar"],
        workspace: buildWorkspace(),
      }),
    ).toStrictEqual({ failed: false, report: "breadth report" });
    expect(addressReportService.renderBreadthReports).toHaveBeenCalledWith({
      format: "json",
      reports: [
        {
          address: "a.ts#Foo.bar",
          directCalls: { callees: [], callers: [] },
          displayName: "Foo.bar",
          id: "a#0",
          location: { column: 1, filePath: "a.ts", line: 3 },
        },
      ],
    });
  });

  it("refuses an address that resolved to a callable the trace does not hold", () => {
    callableAddressService.resolve.mockReturnValue({
      id: "gone#0",
      kind: "resolved",
    });

    expect(
      service.renderBreadth({
        addresses: ["a.ts#Foo.bar"],
        workspace: buildWorkspace(),
      }),
    ).toStrictEqual({
      failed: true,
      rejection: {
        kind: "command-line",
        reasons: ['"a.ts#Foo.bar" resolved to a callable that was not traced.'],
      },
    });
  });
});
