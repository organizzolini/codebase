import { buildSourceLocation } from "@callidescope/interface/testing";
import { createMock } from "@golevelup/ts-vitest";

import type {
  CallableNode,
  DiscoveredCallable,
} from "../src/modules/callables/callables.types";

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
    isExported: true,
    kind: "method",
    location,
    memberName: "example",
    projectName: "example",
    statementCount: 1,
    ...overrides,
  };
}
