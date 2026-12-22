import { describe, expect, it } from "vitest";

import { toReadResult } from "./use-api-read.utilities";

describe(toReadResult, () => {
  const answer = { data: 1, key: "page-1", scope: "query" };
  const asked = { key: "page-2", scope: "query", settled: undefined };

  it("draws a settled answer, else the last of its query", () => {
    expect(toReadResult(answer, undefined, asked)).toStrictEqual({
      data: 1,
      error: undefined,
      isLoading: true,
    });
    expect(toReadResult(answer, undefined, { ...asked, settled: 2 }).data).toBe(
      2,
    );
    expect(
      toReadResult(answer, undefined, { ...asked, scope: "another" }).data,
    ).toBeUndefined();
  });

  it("holds the failure of its own read alone, with the last page", () => {
    const failure = { error: new Error("Down."), key: "page-2" };

    expect(toReadResult(answer, failure, asked)).toStrictEqual({
      data: 1,
      error: failure.error,
      isLoading: false,
    });
    expect(
      toReadResult(answer, failure, { ...asked, key: "page-3" }).error,
    ).toBeUndefined();
  });
});
