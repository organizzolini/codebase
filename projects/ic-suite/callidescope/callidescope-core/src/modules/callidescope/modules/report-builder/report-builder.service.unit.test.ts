import {
  buildReactResult,
  buildSourceLocation,
} from "@callidescope/interface/testing";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildDiscoveredCallable } from "../../../../../testing/discovered-callable";
import { ANALYSIS_MODULES } from "../../../../../testing/modules";

import { ReportBuilderService } from "./report-builder.service";

import type { DiscoveredCallable } from "../../../callables/callables.types";
import type { BuildProjectReportsArguments } from "./report-builder.types";
import type { CallableId } from "@callidescope/interface";

/**
 * A two-project graph: `alpha` holds a chain of `depth` callables and `beta` one, so stacks exist.
 */
function buildArguments(depth: number): BuildProjectReportsArguments {
  const chain = Array.from({ length: depth }, (_, index) =>
    callable({ name: `alpha${String(index)}`, projectName: "alpha" }),
  );
  const [betaId, betaCallable] = callable({
    name: "beta0",
    projectName: "beta",
  });
  const chainIds = chain.map(([callableId]) => callableId);

  return {
    breadthMeasurement: { byCallable: new Map() },
    callablesById: new Map([...chain, [betaId, betaCallable]]),
    condensed: {
      componentIdByNode: new Map(
        [...chainIds, betaId].map((callableId, index) => [callableId, index]),
      ),
      memberIdsByComponent: [...chainIds, betaId].map((callableId) => [
        callableId,
      ]),
      successorsByComponent: [
        ...chainIds.map((_, index) =>
          index === chainIds.length - 1
            ? new Set<number>()
            : new Set([index + 1]),
        ),
        new Set<number>(),
      ],
    },
    entryPoints: {
      addressCallableIds: [],
      entryPoints: [
        { callableId: chainIds[0] ?? "", kind: "decorated-method" },
        { callableId: betaId, kind: "exported-function" },
      ],
      unresolvedAddresses: [],
    },
    fileCountByProject: new Map([
      ["alpha", depth],
      ["beta", 1],
    ]),
    graph: {
      calleeIdsByCaller: new Map(),
      callerIdsByCallee: new Map(),
      edges: [],
      unresolvedCallerIds: new Set(),
      unresolvedCalls: [],
    },
    measurement: {
      byComponent: [
        ...chainIds.map((_, index) => ({
          deepestSuccessor:
            index === chainIds.length - 1 ? undefined : index + 1,
          depth: depth - index,
          moduleIds: new Set<string>(),
          reachesUnresolved: false,
        })),
        {
          deepestSuccessor: undefined,
          depth: 1,
          reachesUnresolved: false,
        },
      ],
    },
    projectNames: ["alpha", "beta"],
  };
}

/** A callable in a named project, at a file path derived from its name. */
function callable(args: {
  name: string;
  projectName: string;
}): [CallableId, DiscoveredCallable] {
  const location = buildSourceLocation({
    filePath: `packages/${args.projectName}/src/${args.name}.ts`,
  });

  return [
    `${location.filePath}#0`,
    buildDiscoveredCallable({
      displayName: args.name,
      id: `${location.filePath}#0`,
      location,
      projectName: args.projectName,
    }),
  ];
}

describe(ReportBuilderService, () => {
  let service: ReportBuilderService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ReportBuilderService, {
      imports: [...ANALYSIS_MODULES],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReportBuilderService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(ReportBuilderService);
  });

  it("reports one project per traced project, in the order they were traced", () => {
    expect(
      service.build(buildArguments(3)).map((report) => report.projectName),
    ).toStrictEqual(["alpha", "beta"]);
  });

  it("counts React results by the project that owns their root", () => {
    const base = buildArguments(3);
    const callableIds = [...base.callablesById.keys()];
    const alphaId = callableIds[0] ?? "";
    const betaId = callableIds.at(-1) ?? "";
    const reports = service.build({
      ...base,
      reactResults: [
        buildReactResult({ projectName: "alpha", rootId: alphaId }),
        buildReactResult({
          metric: "dom-depth",
          projectName: "alpha",
          rootId: alphaId,
        }),
        buildReactResult({ projectName: "beta", rootId: betaId }),
        buildReactResult({ rootId: "unknown.ts#0" }),
      ],
    });

    expect(
      reports.map((project) => [
        project.projectName,
        project.reactResultCount ?? 0,
      ]),
    ).toStrictEqual([
      ["alpha", 2],
      ["beta", 1],
    ]);
  });

  it("puts a stack in the project its entry point belongs to", () => {
    const [alpha] = service.build(buildArguments(3));

    expect(alpha?.stacks).toHaveLength(1);
    expect(alpha?.stacks[0]?.frames[0]?.displayName).toBe("alpha0");
  });

  it("drops an entry point that calls nothing, which is not a stack", () => {
    const beta = service.build(buildArguments(3))[1];

    expect(beta?.stacks).toStrictEqual([]);
  });

  it("counts only the callables a project owns", () => {
    const [alpha, beta] = service.build(buildArguments(3));

    expect(alpha?.summary.callableCount).toBe(3);
    expect(beta?.summary.callableCount).toBe(1);
  });

  it("reports the project's own file count rather than the run's", () => {
    expect(service.build(buildArguments(3))[0]?.summary.fileCount).toBe(3);
  });

  it("builds a callable's breadth report from its direct callees", () => {
    const base = buildArguments(3);
    const [alpha0Id, alpha1Id, alpha2Id] = [...base.callablesById.keys()];
    const reports = service.build({
      ...base,
      breadthMeasurement: {
        byCallable: new Map([
          [
            alpha0Id ?? "",
            { breadth: 2, calleeIds: [alpha1Id ?? "", alpha2Id ?? ""] },
          ],
        ]),
      },
    });

    const [breadthReport] = reports[0]?.callableBreadths ?? [];

    expect(breadthReport).toStrictEqual({
      breadth: 2,
      callees: [
        { displayName: "alpha1", id: alpha1Id },
        { displayName: "alpha2", id: alpha2Id },
      ],
      displayName: "alpha0",
      id: alpha0Id,
      location: buildSourceLocation({
        filePath: "packages/alpha/src/alpha0.ts",
      }),
      signature: breadthReport?.signature,
    });
  });

  it("reads a breadth report's signature the same way a stack frame does", () => {
    const base = buildArguments(3);
    const [alpha0Id, alpha1Id] = [...base.callablesById.keys()];
    const reports = service.build({
      ...base,
      breadthMeasurement: {
        byCallable: new Map([
          [alpha0Id ?? "", { breadth: 1, calleeIds: [alpha1Id ?? ""] }],
        ]),
      },
    });

    expect(reports[0]?.callableBreadths[0]?.signature).toBeDefined();
  });

  it("omits a callable with no direct callees from its breadth report", () => {
    const reports = service.build(buildArguments(3));

    expect(reports[1]?.callableBreadths).toStrictEqual([]);
  });

  it("skips a callee the run never collected", () => {
    const base = buildArguments(3);
    const [alpha0Id] = [...base.callablesById.keys()];
    const reports = service.build({
      ...base,
      breadthMeasurement: {
        byCallable: new Map([
          [alpha0Id ?? "", { breadth: 1, calleeIds: ["nowhere.ts#0"] }],
        ]),
      },
    });

    expect(reports[0]?.callableBreadths[0]?.callees).toStrictEqual([]);
  });

  it("skips an entry point whose callable was never collected", () => {
    const base = buildArguments(3);
    const reports = service.build({
      ...base,
      entryPoints: {
        addressCallableIds: [],
        entryPoints: [
          ...base.entryPoints.entryPoints,
          { callableId: "nowhere.ts#0", kind: "orphan-root" },
        ],
        unresolvedAddresses: [],
      },
    });

    expect(reports[0]?.stacks).toHaveLength(1);
  });

  it("skips a callable no component was measured for", () => {
    const base = buildArguments(3);
    const reports = service.build({
      ...base,
      condensed: { ...base.condensed, componentIdByNode: new Map() },
    });

    expect(reports[0]?.stacks).toStrictEqual([]);
  });

  it("skips a component the depth pass never measured", () => {
    const base = buildArguments(3);
    const reports = service.build({
      ...base,
      measurement: { byComponent: [] },
    });

    expect(reports[0]?.stacks).toStrictEqual([]);
  });

  it("reports no files rather than failing when a project traced none", () => {
    const base = buildArguments(3);

    expect(
      service.build({ ...base, fileCountByProject: new Map() })[0]?.summary
        .fileCount,
    ).toBe(0);
  });
});
