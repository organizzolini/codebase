import { describe, expect, it } from "vitest";

import { LoggerService } from "@codebase/observability";

import {
  mergedTableMessage,
  replaceDryRunMessage,
  transferDoneMessage,
  transferStartMessage,
} from "./postgresql-transfer.constants";

const result = { inserted: 2, table: "fixture.widgets", updated: 1 };

describe("postgresql-transfer log messages", () => {
  it.each([
    ["a merge start", transferStartMessage({ mode: "merge" }, ["a"], labels())],
    ["a merged table", mergedTableMessage(result, false)],
    ["a previewed table", mergedTableMessage(result, true)],
    ["a finished sync", transferDoneMessage(false, "target")],
    ["a previewed sync", transferDoneMessage(true, "target")],
    ["a previewed replace", replaceDryRunMessage(["a"], "source", "target")],
  ])("%s follows the logging convention", (_name, message) => {
    expect.hasAssertions();

    expect(() => {
      new LoggerService().log(message);
    }).not.toThrow();
  });
});

/** The labels a sync names its source and target by. */
function labels(): { source: string; target: string } {
  return { source: "source", target: "target" };
}
