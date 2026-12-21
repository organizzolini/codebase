import { buildSourceLocation } from "./callables";

import type { ReactResult } from "../src";

/** Builds one React result, with the path that led to it. */
export function buildReactResult(
  overrides: Partial<ReactResult> = {},
): ReactResult {
  return {
    frames: [
      {
        kind: "component",
        location: buildSourceLocation({
          filePath: "src/example.tsx",
          line: 12,
        }),
        tagName: "Example",
      },
    ],
    isLowerBound: false,
    limit: 1,
    metric: "component-depth",
    projectName: "example",
    rootId: "src/example.tsx#0",
    value: 2,
    ...overrides,
  };
}
