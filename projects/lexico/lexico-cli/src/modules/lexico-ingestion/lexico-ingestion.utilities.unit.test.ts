import { describe, expect, it } from "vitest";

import { describeError } from "./lexico-ingestion.utilities";

describe(describeError, () => {
  it("keeps an error's stack, which names its message", () => {
    const error = new Error("boom");

    expect(describeError(error)).toBe(error.stack);
    expect(describeError(error)).toContain("Error: boom\n    at ");
  });

  it("keeps the message of an error without a stack", () => {
    expect(describeError(Object.assign(new Error("boom"), { stack: "" }))).toBe(
      "boom",
    );
  });

  it("keeps a thrown value that is no error", () => {
    expect(describeError("boom")).toBe("boom");
  });
});
