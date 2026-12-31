import { buildSourceLocation } from "@callidescope/interface/testing";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildDiscoveredCallable } from "../../../../../../../testing";
import { buildCallEdge } from "../../../../../../../testing/discovered-callable";
import { ANALYSIS_MODULES } from "../../../../../../../testing/modules";
import { SignaturesService } from "../../../../../signatures/signatures.service";
import { CallableBreadthService } from "../callable-breadth/callable-breadth.service";
import { CallableGraphService } from "../callable-graph/callable-graph.service";
import { GraphDepthService } from "../graph-depth/graph-depth.service";
import { StronglyConnectedComponentsService } from "../strongly-connected-components/strongly-connected-components.service";

import { CallableDepthService } from "./callable-depth.service";
import { CallablePathsService } from "./modules/callable-paths/callable-paths.service";
import { DocumentationService } from "./modules/callable-paths/modules/documentation/documentation.service";

import type { DiscoveredCallable } from "../../../../../callables/callables.types";
import type { CallGraph } from "../../graph.types";
import type { CallEdge, UnresolvedCall } from "../edges/edges.types";
import type { CallableId } from "@callidescope/interface";

/** Builds the callable lookup a traversal reads names from. */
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

/** Indexes edges into a callable graph. */
function indexEdges(
  edges: readonly CallEdge[],
  unresolvedCalls: readonly UnresolvedCall[] = [],
): CallGraph {
  return new CallableGraphService(
    new CallableBreadthService(),
    new GraphDepthService(),
    new StronglyConnectedComponentsService(),
  ).indexEdges({ edges, unresolvedCalls });
}

/** Names the frames of every stack, for a compact assertion. */
function namesOf(
  stacks: readonly { frames: readonly { displayName: string }[] }[],
): string[][] {
  return stacks.map((stack) => stack.frames.map((frame) => frame.displayName));
}

describe(CallableDepthService, () => {
  let service: CallableDepthService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(CallableDepthService, {
      imports: [...ANALYSIS_MODULES],
      providers: [CallablePathsService, DocumentationService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CallableDepthService, {
      imports: [...ANALYSIS_MODULES],
      providers: [CallablePathsService, DocumentationService],
    });

    expect(instance).toBeInstanceOf(CallableDepthService);
  });

  it("walks a chain down to its leaf", () => {
    const ids = ["a", "b", "c"];
    const graph = indexEdges([
      buildCallEdge("a", "b"),
      buildCallEdge("b", "c"),
    ]);

    const result = service.buildDownwardStacks({
      callablesById: buildCallables(ids),
      graph,
      startId: "a",
    });

    expect(namesOf(result.stacks)).toStrictEqual([["a", "b", "c"]]);
    expect(result.truncated).toBe(false);
  });

  it("branches into one stack per distinct callee", () => {
    const ids = ["a", "b", "c"];
    const graph = indexEdges([
      buildCallEdge("a", "b"),
      buildCallEdge("a", "c"),
    ]);

    const result = service.buildDownwardStacks({
      callablesById: buildCallables(ids),
      graph,
      startId: "a",
    });

    expect(namesOf(result.stacks)).toStrictEqual([
      ["a", "b"],
      ["a", "c"],
    ]);
  });

  it("closes a cycle rather than looping forever", () => {
    const ids = ["a", "b"];
    const graph = indexEdges([
      buildCallEdge("a", "b"),
      buildCallEdge("b", "a"),
    ]);

    const result = service.buildDownwardStacks({
      callablesById: buildCallables(ids),
      graph,
      startId: "a",
    });

    expect(namesOf(result.stacks)).toStrictEqual([["a", "b", "a"]]);
    expect(result.stacks[0]?.frames.at(-1)?.isCycle).toBe(true);
  });

  it("stops a path at a callee the collection never described", () => {
    const graph = indexEdges([buildCallEdge("a", "unknown")]);

    const result = service.buildDownwardStacks({
      callablesById: buildCallables(["a"]),
      graph,
      startId: "a",
    });

    expect(namesOf(result.stacks)).toStrictEqual([["a"]]);
  });

  it("marks a path holding an unresolved call as a lower bound", () => {
    const unresolvedCalls: UnresolvedCall[] = [
      {
        calleeText: "callback()",
        callerId: "b",
        callSite: { column: 1, filePath: "example.ts", line: 1 },
        reason: "dynamic-value",
      },
    ];
    const graph = indexEdges([buildCallEdge("a", "b")], unresolvedCalls);

    const result = service.buildDownwardStacks({
      callablesById: buildCallables(["a", "b"]),
      graph,
      startId: "a",
    });

    expect(result.stacks[0]?.isLowerBound).toBe(true);
  });

  it("skips a frame for an id the collection never described", () => {
    const graph = indexEdges([]);

    const result = service.buildDownwardStacks({
      callablesById: buildCallables(["a"]),
      graph,
      startId: "unknown",
    });

    expect(result.stacks).toStrictEqual([{ frames: [], isLowerBound: false }]);
  });

  it("returns one entry-point-only stack for a leaf", () => {
    const graph = indexEdges([]);

    const result = service.buildDownwardStacks({
      callablesById: buildCallables(["a"]),
      graph,
      startId: "a",
    });

    expect(namesOf(result.stacks)).toStrictEqual([["a"]]);
  });

  it("caps enumeration and reports the walk as truncated", () => {
    const ids = [
      "a",
      ...Array.from({ length: 250 }, (_, index) => `leaf${index}`),
    ];
    const graph = indexEdges(
      ids
        .filter((id) => id !== "a")
        .map((leafId) => buildCallEdge("a", leafId)),
    );

    const result = service.buildDownwardStacks({
      callablesById: buildCallables(ids),
      graph,
      startId: "a",
    });

    expect(result.truncated).toBe(true);
    expect(result.stacks.length).toBeLessThan(250);
  });

  it("walks every caller up to a root", () => {
    const ids = ["a", "b", "c"];
    const graph = indexEdges([
      buildCallEdge("a", "b"),
      buildCallEdge("b", "c"),
    ]);

    const result = service.buildUpwardStacks({
      callablesById: buildCallables(ids),
      graph,
      startId: "c",
    });

    expect(namesOf(result.stacks)).toStrictEqual([["a", "b", "c"]]);
  });

  it("branches into one stack per distinct caller", () => {
    const ids = ["a", "b", "c"];
    const graph = indexEdges([
      buildCallEdge("a", "c"),
      buildCallEdge("b", "c"),
    ]);

    const result = service.buildUpwardStacks({
      callablesById: buildCallables(ids),
      graph,
      startId: "c",
    });

    expect(namesOf(result.stacks)).toStrictEqual([
      ["a", "c"],
      ["b", "c"],
    ]);
  });

  it("returns one entry-point-only stack for a callable with no callers", () => {
    const graph = indexEdges([]);

    const result = service.buildUpwardStacks({
      callablesById: buildCallables(["a"]),
      graph,
      startId: "a",
    });

    expect(namesOf(result.stacks)).toStrictEqual([["a"]]);
  });

  it("uses the frame documentation and signature paths service reads", () => {
    const graph = indexEdges([]);
    const subject = new CallableDepthService(
      new CallablePathsService(
        new DocumentationService(),
        new SignaturesService(),
      ),
    );

    const result = subject.buildDownwardStacks({
      callablesById: buildCallables(["a"]),
      graph,
      startId: "a",
    });

    expect(result.stacks[0]?.frames[0]).toMatchObject({
      displayName: "a",
      isCycle: false,
    });
  });
});
