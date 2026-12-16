import {
  buildReactResult,
  buildSourceLocation,
} from "@callidescope/interface/testing";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectReportsService } from "./project-reports.service";

import type {
  CallableBreadthReport,
  CallStack,
  ProjectLimits,
  ProjectLimitsLookup,
  ProjectReport,
} from "@callidescope/interface";

/** A callable's breadth report, declared in a file named after it. */
function buildBreadthReport(args: {
  breadth: number;
  name: string;
}): CallableBreadthReport {
  return {
    breadth: args.breadth,
    callees: [],
    displayName: args.name,
    id: `${args.name}.ts#0`,
    location: buildSourceLocation({ filePath: `${args.name}.ts` }),
    signature: undefined,
  };
}

/** One project's limits, carrying whichever provenance the case needs. */
function buildLimits(args: {
  breadth?: number | undefined;
  depth?: number | undefined;
  path?: string | undefined;
}): ProjectLimits {
  return {
    maximumCallableBreadth: args.breadth,
    maximumCallableDepth: args.depth ?? Infinity,
    maximumComponentBreadth: undefined,
    maximumComponentDepth: undefined,
    maximumDomBreadth: undefined,
    maximumDomDepth: undefined,
    path: args.path ?? "callidescope.config.ts",
  };
}

/** A lookup with a workspace default and whatever a project overrode. */
function buildLookup(args: {
  byProject?: Record<string, ProjectLimits> | undefined;
  workspace: ProjectLimits;
}): ProjectLimitsLookup {
  return {
    byProject: new Map(Object.entries(args.byProject ?? {})),
    workspace: args.workspace,
  };
}

/**
 * Two projects: `alpha` holds one stack of `depth` and a file per level, `beta` holds one file and
 * no stack.
 */
function buildReports(
  args: {
    alphaBreadths?: readonly CallableBreadthReport[];
    alphaFileCount?: number;
    alphaStacks?: boolean;
    betaBreadths?: readonly CallableBreadthReport[];
    depth?: number;
  } = {},
): ProjectReport[] {
  const depth = args.depth ?? 3;
  const summary = {
    callableCount: 0,
    cyclicComponentCount: 0,
    edgeCount: 0,
    entryPointCount: 0,
    maximumDepth: 0,
    projectCount: 1,
    unresolvedCallCount: 0,
  };

  return [
    {
      callableBreadths: args.alphaBreadths ?? [],
      projectName: "alpha",
      stacks: args.alphaStacks === false ? [] : [buildStack(depth)],
      summary: { ...summary, fileCount: args.alphaFileCount ?? depth },
    },
    {
      callableBreadths: args.betaBreadths ?? [],
      projectName: "beta",
      stacks: [],
      summary: { ...summary, fileCount: 1 },
    },
  ];
}

/** One stack of the given depth, rooted in a named entry point. */
function buildStack(depth: number): CallStack {
  return {
    depth,
    entryPointKind: "decorated-method",
    frames: [],
    isLowerBound: false,
  };
}

describe(ProjectReportsService, () => {
  let service: ProjectReportsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ProjectReportsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectReportsService);

    expect(instance).toBeInstanceOf(ProjectReportsService);
  });

  // 📏 The depth gate

  it("fails only on the stacks past the limit", () => {
    const reports = buildReports();

    expect(
      service.findDeepStacks({
        limits: buildLookup({ workspace: buildLimits({ depth: 2 }) }),
        reports,
      }),
    ).toHaveLength(1);
    expect(
      service.findDeepStacks({
        limits: buildLookup({ workspace: buildLimits({ depth: 3 }) }),
        reports,
      }),
    ).toStrictEqual([]);
  });

  it("stamps each finding with the limit it broke", () => {
    const reports = buildReports();

    expect(
      service.findDeepStacks({
        limits: buildLookup({ workspace: buildLimits({ depth: 1 }) }),
        reports,
      })[0]?.limit,
    ).toBe(1);
  });

  it("reports the deepest stack first", () => {
    const reports: ProjectReport[] = buildReports({ depth: 4 });
    const shallow = buildReports({ depth: 2 });

    const findings = service.findDeepStacks({
      limits: buildLookup({ workspace: buildLimits({ depth: 1 }) }),
      reports: [...reports, ...shallow],
    });

    expect(findings.map((finding) => finding.depth)).toStrictEqual([4, 2]);
  });

  // 🏘 Every project judged against its own limits

  it("judges a stack against the limit of the project that roots it", () => {
    const reports = buildReports();

    const findings = service.findDeepStacks({
      limits: buildLookup({
        byProject: { alpha: buildLimits({ depth: 2 }) },
        workspace: buildLimits({ depth: 9 }),
      }),
      reports,
    });

    expect(findings.map((finding) => finding.limit)).toStrictEqual([2]);
  });

  it("leaves a stack alone when only another project's limit would fail it", () => {
    const reports = buildReports();

    expect(
      service.findDeepStacks({
        limits: buildLookup({
          byProject: {
            alpha: buildLimits({ depth: 3 }),
            beta: buildLimits({ depth: 1 }),
          },
          workspace: buildLimits({ depth: 3 }),
        }),
        reports,
      }),
    ).toStrictEqual([]);
  });

  it("judges a project declaring no limit against the workspace's", () => {
    const reports = buildReports();

    const findings = service.findDeepStacks({
      limits: buildLookup({
        byProject: { alpha: buildLimits({ depth: 2 }) },
        workspace: buildLimits({ depth: 2 }),
      }),
      reports,
    });

    expect(findings.map((finding) => finding.limit)).toStrictEqual([2]);
  });

  it("does not clamp a project declaring a limit higher than the workspace's", () => {
    const reports = buildReports();

    expect(
      service.findDeepStacks({
        limits: buildLookup({
          byProject: { alpha: buildLimits({ depth: 8 }) },
          workspace: buildLimits({ depth: 1 }),
        }),
        reports,
      }),
    ).toStrictEqual([]);
  });

  it("judges a project the lookup never named against the workspace's limit", () => {
    const reports = buildReports();

    const findings = service.findDeepStacks({
      limits: buildLookup({ workspace: buildLimits({ depth: 2 }) }),
      reports,
    });

    expect(findings.map((finding) => finding.limit)).toStrictEqual([2]);
  });

  it("fails only on the callables past the breadth limit", () => {
    const reports = buildReports({
      alphaBreadths: [buildBreadthReport({ breadth: 2, name: "alpha0" })],
    });

    expect(
      service.findWideCallables({
        limits: buildLookup({ workspace: buildLimits({ breadth: 1 }) }),
        reports,
      }),
    ).toHaveLength(1);
    expect(
      service.findWideCallables({
        limits: buildLookup({ workspace: buildLimits({ breadth: 2 }) }),
        reports,
      }),
    ).toStrictEqual([]);
  });

  it("reports nothing when no configuration declared a breadth limit", () => {
    const reports = buildReports({
      alphaBreadths: [buildBreadthReport({ breadth: 1, name: "alpha0" })],
    });

    expect(
      service.findWideCallables({
        limits: buildLookup({ workspace: buildLimits({}) }),
        reports,
      }),
    ).toStrictEqual([]);
  });

  it("judges a callable against the limit of the project declaring it", () => {
    const reports = buildReports({
      alphaBreadths: [buildBreadthReport({ breadth: 1, name: "alpha0" })],
    });

    const findings = service.findWideCallables({
      limits: buildLookup({
        byProject: { alpha: buildLimits({ breadth: 0 }) },
        workspace: buildLimits({ breadth: 9 }),
      }),
      reports,
    });

    expect(findings.map((finding) => finding.limit)).toStrictEqual([0]);
  });

  it("stamps each wide-callable finding with the limit it broke", () => {
    const reports = buildReports({
      alphaBreadths: [buildBreadthReport({ breadth: 1, name: "alpha0" })],
    });

    expect(
      service.findWideCallables({
        limits: buildLookup({ workspace: buildLimits({ breadth: 0 }) }),
        reports,
      })[0]?.limit,
    ).toBe(0);
  });

  it("reports the widest callable first", () => {
    const reports = buildReports({
      alphaBreadths: [
        buildBreadthReport({ breadth: 1, name: "alpha0" }),
        buildBreadthReport({ breadth: 2, name: "alpha1" }),
      ],
    });

    const findings = service.findWideCallables({
      limits: buildLookup({ workspace: buildLimits({ breadth: 0 }) }),
      reports,
    });

    expect(findings.map((finding) => finding.breadth)).toStrictEqual([2, 1]);
  });

  // 🎯 Only the projects a verdict covers

  it("returns the findings the named projects own", () => {
    const findings = service.findOwnedFindings({
      limits: buildLookup({ workspace: buildLimits({ depth: 1 }) }),
      projectNames: ["alpha"],
      reports: buildReports(),
    });

    expect(findings.deepStacks).toHaveLength(1);
    expect(findings.wideCallables).toStrictEqual([]);
  });

  it("drops a finding a project outside the named set owns", () => {
    // The same stacks, the same limit, and a different set of projects
    // entitled to fail on them — which is the whole of the narrowing.
    expect(
      service.findOwnedFindings({
        limits: buildLookup({ workspace: buildLimits({ depth: 1 }) }),
        projectNames: ["beta"],
        reports: buildReports(),
      }).deepStacks,
    ).toStrictEqual([]);
  });

  it("narrows a breadth finding to the project declaring the callable", () => {
    const reports = buildReports({
      alphaBreadths: [buildBreadthReport({ breadth: 1, name: "alpha0" })],
      betaBreadths: [buildBreadthReport({ breadth: 1, name: "beta0" })],
    });
    const limits = buildLookup({ workspace: buildLimits({ breadth: 0 }) });

    expect(
      service
        .findOwnedFindings({ limits, projectNames: ["beta"], reports })
        .wideCallables.map((finding) => finding.displayName),
    ).toStrictEqual(["beta0"]);
  });

  it("returns React results only to the project owning their root", () => {
    const reports = buildReports();
    const reactResults = [
      {
        ...buildReactResult({ rootId: "apps/storefront/src/index.ts#0" }),
        projectName: "alpha",
      },
      {
        ...buildReactResult({
          rootId: "packages/component-library/src/index.ts#0",
        }),
        projectName: "beta",
      },
    ];

    expect(
      service.findOwnedFindings({
        limits: buildLookup({ workspace: buildLimits({ depth: 1 }) }),
        projectNames: ["alpha"],
        reactResults,
        reports,
      }).reactResults,
    ).toStrictEqual([reactResults[0]]);
  });

  it("contributes nothing for a named project holding no report", () => {
    expect(
      service.findOwnedFindings({
        limits: buildLookup({ workspace: buildLimits({ depth: 1 }) }),
        projectNames: ["gamma"],
        reports: buildReports(),
      }),
    ).toStrictEqual({ deepStacks: [], wideCallables: [] });
  });

  // 🙈 Projects the run never read

  it("reports nothing unread when a file of every named project was read", () => {
    expect(
      service.findUnreadProjects({
        projectNames: ["alpha", "beta"],
        reports: buildReports(),
      }),
    ).toStrictEqual([]);
  });

  it("names a project whose own files were all filtered out", () => {
    // Owning no finding and being clean look identical from the outside: the
    // project's own `fileCount` is what tells them apart, and the rest of the
    // run stays fully measured either way.

    expect(
      service.findUnreadProjects({
        projectNames: ["alpha", "beta"],
        reports: buildReports({ alphaFileCount: 0 }),
      }),
    ).toStrictEqual(["alpha"]);
  });

  it("counts a project holding files that declare no callable as read", () => {
    // The shape five projects in this repository have: a `tsconfig.json`
    // naming only their own configuration files and their tests. Those files
    // were read, so a verdict on them is a verdict on something — asking for a
    // callable would fail every one of them for holding no functions.
    expect(
      service.findUnreadProjects({
        projectNames: ["alpha"],
        reports: buildReports({ alphaStacks: false }),
      }),
    ).toStrictEqual([]);
  });

  it("names a project the run holds no report for at all", () => {
    // What a project the workspace configuration excludes looks like: never
    // discovered, so never reported, so never judged unless this says so.
    expect(
      service.findUnreadProjects({
        projectNames: ["gamma"],
        reports: buildReports(),
      }),
    ).toStrictEqual(["gamma"]);
  });
});
