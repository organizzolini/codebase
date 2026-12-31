import { buildSourceLocation } from "@callidescope/interface/testing";
import { createMock } from "@golevelup/ts-vitest";

import type {
  CallableNode,
  DiscoveredCallable,
} from "../src/modules/callables/callables.types";
import type { CallEdge } from "../src/modules/callidescope/modules/graph/modules/edges/edges.types";

/** Builds a direct call from one callable to another. */
export function buildCallEdge(from: string, to: string): CallEdge {
  return {
    calleeId: to,
    callerId: from,
    callSite: { column: 1, filePath: "example.ts", line: 1 },
    candidateCount: 1,
    resolution: "direct",
  };
}

/**
 * Builds a discovered callable for tests that only read its described node.
 * Declaration and program come from `createMock`, not a cast.
 */
export function buildDiscoveredCallable(
  overrides: Partial<CallableNode> = {},
): DiscoveredCallable {
  return {
    declaration: createMock<DiscoveredCallable["declaration"]>(),
    node: buildCallableNode(overrides),
    projectProgram: createMock<DiscoveredCallable["projectProgram"]>(),
  };
}

/**
 * Builds a callable node with every field populated, so adding a field to
 * `CallableNode` does not break tests that build one.
 */
function buildCallableNode(overrides: Partial<CallableNode>): CallableNode {
  const location = overrides.location ?? buildSourceLocation();

  return {
    displayName: "ExampleService.example",
    enclosingTypeName: "ExampleService",
    id: `${location.filePath}#0`,
    kind: "method",
    location,
    memberName: "example",
    projectName: "example",
    statementCount: 1,
    ...overrides,
  };
}
