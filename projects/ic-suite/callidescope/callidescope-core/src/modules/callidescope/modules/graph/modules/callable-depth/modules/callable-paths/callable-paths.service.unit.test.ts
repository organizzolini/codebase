import { buildSourceLocation } from "@callidescope/interface/testing";
import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildDiscoveredCallable } from "../../../../../../../../../testing";
import { ANALYSIS_MODULES } from "../../../../../../../../../testing/modules";
import { SignaturesService } from "../../../../../../../signatures/signatures.service";
import { CallableBreadthService } from "../../../callable-breadth/callable-breadth.service";
import { CallableGraphService } from "../../../callable-graph/callable-graph.service";
import { GraphDepthService } from "../../../graph-depth/graph-depth.service";
import { StronglyConnectedComponentsService } from "../../../strongly-connected-components/strongly-connected-components.service";

import { CallablePathsService } from "./callable-paths.service";
import { DocumentationService } from "./modules/documentation/documentation.service";

import type { DiscoveredCallable } from "../../../../../../../callables/callables.types";
import type { CallEdge } from "../../../edges/edges.types";
import type { CallableId } from "@callidescope/interface";
import type ts from "typescript";

/** Builds the callable lookup a path reconstruction reads names from. */
function buildCallables(ids: string[]): Map<CallableId, DiscoveredCallable> {
  return new Map(
    ids.map((id) => [
      id,
      buildDiscoveredCallable({
        displayName: id,
        id,
        location: buildSourceLocation({ filePath: `${id}.ts` }),
      }),
    ]),
  );
}

/** Rebuilds the deepest path below an entry point. */
function buildPath(args: {
  entryPointId: string;
  ids: string[];
  pairs: [string, string][];
}): { displayName: string; isCycle: boolean }[] {
  const stronglyConnectedComponentsService =
    new StronglyConnectedComponentsService();
  const depthService = new GraphDepthService();
  const assembled = new CallableGraphService(
    new CallableBreadthService(),
    depthService,
    stronglyConnectedComponentsService,
  ).assemble({
    callableIds: args.ids,
    edges: {
      edges: args.pairs.map(([from, to]) => edge(from, to)),
      unresolvedCalls: [],
    },
  });

  return new CallablePathsService(
    new DocumentationService(),
    new SignaturesService(),
  )
    .buildDeepestPath({
      callablesById: buildCallables(args.ids),
      condensed: assembled.condensed,
      entryPointId: args.entryPointId,
      measurement: assembled.measurement,
    })
    .map((frame) => ({
      displayName: frame.displayName,
      isCycle: frame.isCycle,
    }));
}

/** Builds an edge between two identifiers. */
function edge(from: string, to: string): CallEdge {
  return {
    calleeId: to,
    callerId: from,
    callSite: { column: 1, filePath: "example.ts", line: 1 },
    candidateCount: 1,
    resolution: "direct",
  };
}

describe(CallablePathsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CallablePathsService, {
      imports: [...ANALYSIS_MODULES],
      providers: [DocumentationService],
    });

    expect(instance).toBeInstanceOf(CallablePathsService);
  });

  it("returns the entry point alone when nothing hangs below it", () => {
    expect(
      buildPath({ entryPointId: "a", ids: ["a"], pairs: [] }),
    ).toStrictEqual([{ displayName: "a", isCycle: false }]);
  });

  it("walks a chain from the entry point to the leaf", () => {
    const frames = buildPath({
      entryPointId: "a",
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["b", "c"],
      ],
    });

    expect(frames.map((frame) => frame.displayName)).toStrictEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("follows the deeper branch when a callable has several", () => {
    const frames = buildPath({
      entryPointId: "a",
      ids: ["a", "b", "c", "d"],
      pairs: [
        ["a", "b"],
        ["a", "c"],
        ["c", "d"],
      ],
    });

    expect(frames.map((frame) => frame.displayName)).toStrictEqual([
      "a",
      "c",
      "d",
    ]);
  });

  it("marks every frame of a cycle", () => {
    const frames = buildPath({
      entryPointId: "a",
      ids: ["a", "b"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
      ],
    });

    expect(frames.every((frame) => frame.isCycle)).toBe(true);
  });

  it("starts a cycle at the member the path actually entered", () => {
    const frames = buildPath({
      entryPointId: "a",
      ids: ["a", "b"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
      ],
    });

    expect(frames[0]?.displayName).toBe("a");
  });

  it("terminates rather than looping forever on a cycle", () => {
    const frames = buildPath({
      entryPointId: "a",
      ids: ["a", "b", "c"],
      pairs: [
        ["a", "b"],
        ["b", "a"],
        ["b", "c"],
      ],
    });

    expect(frames).toHaveLength(3);
  });

  it("skips a member it has no description for", () => {
    const frames = new CallablePathsService(
      new DocumentationService(),
      new SignaturesService(),
    ).buildDeepestPath({
      callablesById: buildCallables(["known"]),
      condensed: {
        componentIdByNode: new Map([["known", 0]]),
        memberIdsByComponent: [["known", "unknown"]],
        successorsByComponent: [new Set()],
      },
      entryPointId: "known",
      measurement: {
        byComponent: [
          {
            deepestSuccessor: undefined,
            depth: 2,
            reachesUnresolved: false,
          },
        ],
      },
    });

    expect(frames.map((frame) => frame.displayName)).toStrictEqual(["known"]);
  });

  it("leaves a cycle in place when it was entered at its first member", () => {
    const frames = new CallablePathsService(
      new DocumentationService(),
      new SignaturesService(),
    ).buildDeepestPath({
      callablesById: buildCallables(["first", "second"]),
      condensed: {
        componentIdByNode: new Map([
          ["first", 0],
          ["second", 0],
        ]),
        memberIdsByComponent: [["first", "second"]],
        successorsByComponent: [new Set()],
      },
      entryPointId: "first",
      measurement: {
        byComponent: [
          {
            deepestSuccessor: undefined,
            depth: 2,
            reachesUnresolved: false,
          },
        ],
      },
    });

    expect(frames.map((frame) => frame.displayName)).toStrictEqual([
      "first",
      "second",
    ]);
  });

  it("stops at a component the condensation does not describe", () => {
    const frames = new CallablePathsService(
      new DocumentationService(),
      new SignaturesService(),
    ).buildDeepestPath({
      callablesById: buildCallables(["a"]),
      condensed: {
        componentIdByNode: new Map([["a", 7]]),
        memberIdsByComponent: [],
        successorsByComponent: [],
      },
      entryPointId: "a",
      measurement: { byComponent: [] },
    });

    expect(frames).toStrictEqual([]);
  });

  it("leaves a cycle in place when the entered member is not one of them", () => {
    const frames = new CallablePathsService(
      new DocumentationService(),
      new SignaturesService(),
    ).buildDeepestPath({
      callablesById: buildCallables(["first", "second"]),
      condensed: {
        componentIdByNode: new Map([["outside", 0]]),
        memberIdsByComponent: [["first", "second"]],
        successorsByComponent: [new Set()],
      },
      entryPointId: "outside",
      measurement: {
        byComponent: [
          {
            deepestSuccessor: undefined,
            depth: 2,
            reachesUnresolved: false,
          },
        ],
      },
    });

    expect(frames.map((frame) => frame.displayName)).toStrictEqual([
      "first",
      "second",
    ]);
  });

  it("rotates a cycle to start where the path entered it", () => {
    const frames = new CallablePathsService(
      new DocumentationService(),
      new SignaturesService(),
    ).buildDeepestPath({
      callablesById: buildCallables(["first", "second", "third"]),
      condensed: {
        componentIdByNode: new Map([
          ["first", 0],
          ["second", 0],
          ["third", 0],
        ]),
        memberIdsByComponent: [["first", "second", "third"]],
        successorsByComponent: [new Set()],
      },
      entryPointId: "third",
      measurement: {
        byComponent: [
          {
            deepestSuccessor: undefined,
            depth: 3,
            reachesUnresolved: false,
          },
        ],
      },
    });

    expect(frames.map((frame) => frame.displayName)).toStrictEqual([
      "third",
      "first",
      "second",
    ]);
  });

  it("orders a cycle it merely reaches by id, however a walk met it", () => {
    const frames = new CallablePathsService(
      new DocumentationService(),
      new SignaturesService(),
    ).buildDeepestPath({
      callablesById: buildCallables(["first", "second"]),
      condensed: {
        componentIdByNode: new Map([["outside", 0]]),
        memberIdsByComponent: [["second", "first"]],
        successorsByComponent: [new Set()],
      },
      entryPointId: "outside",
      measurement: {
        byComponent: [
          {
            deepestSuccessor: undefined,
            depth: 2,
            reachesUnresolved: false,
          },
        ],
      },
    });

    expect(frames.map((frame) => frame.displayName)).toStrictEqual([
      "first",
      "second",
    ]);
  });

  it("returns nothing for a callable the graph never saw", () => {
    expect(
      buildPath({ entryPointId: "missing", ids: ["a"], pairs: [] }),
    ).toStrictEqual([]);
  });

  describe("prepareText", () => {
    const buildService = (): CallablePathsService =>
      new CallablePathsService(
        new DocumentationService(),
        new SignaturesService(),
      );

    const buildProgram = (): DiscoveredCallable["projectProgram"] => {
      const projectProgram = createMock<DiscoveredCallable["projectProgram"]>();

      vi.mocked(projectProgram.withChecker).mockImplementation(
        (use: (checker: ts.TypeChecker) => unknown) =>
          use(createMock<ts.TypeChecker>()),
      );

      return projectProgram;
    };

    it("releases each program once, after reading all of its callables", () => {
      const first = buildProgram();
      const second = buildProgram();
      const callables = [
        { ...buildDiscoveredCallable({ id: "a" }), projectProgram: first },
        { ...buildDiscoveredCallable({ id: "b" }), projectProgram: second },
        { ...buildDiscoveredCallable({ id: "c" }), projectProgram: first },
      ];

      buildService().prepareText(callables);

      expect(first.withChecker).toHaveBeenCalledTimes(2);
      expect(first.release).toHaveBeenCalledTimes(1);
      expect(second.release).toHaveBeenCalledTimes(1);
    });

    it("reads nothing again for a callable it already remembers", () => {
      const projectProgram = buildProgram();
      const callable = {
        ...buildDiscoveredCallable({ id: "a" }),
        projectProgram,
      };
      const service = buildService();

      service.prepareText([callable]);
      service.prepareText([callable]);

      expect(projectProgram.withChecker).toHaveBeenCalledTimes(1);
      expect(projectProgram.release).toHaveBeenCalledTimes(1);
    });
  });
});
