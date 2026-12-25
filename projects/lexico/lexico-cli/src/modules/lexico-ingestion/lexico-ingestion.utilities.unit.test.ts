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

  it("follows the causes of an error to the last one", () => {
    const reason = new Error("getaddrinfo ENOTFOUND host");
    const middle = new Error("connect failed", { cause: reason });
    const error = new TypeError("fetch failed", { cause: middle });

    expect(describeError(error)).toBe(
      `${error.stack}\nCaused by: ${middle.stack}\nCaused by: ${reason.stack}`,
    );
  });

  it("names each address an aggregate of them failed on", () => {
    const first = new Error("connect ECONNREFUSED 127.0.0.1:443");
    const second = new Error("connect ENETUNREACH ::1:443");
    const aggregate = new AggregateError(
      [first, second],
      "no address answered",
    );

    expect(
      describeError(new TypeError("fetch failed", { cause: aggregate })),
    ).toContain(
      `Caused by: ${aggregate.stack}\nCaused by: ${first.stack}\nCaused by: ${second.stack}`,
    );
  });

  it("stops at a cause already described", () => {
    const first = new Error("first");
    const second = new Error("second", { cause: first });
    first.cause = second;

    expect(describeError(first)).toBe(
      `${first.stack}\nCaused by: ${second.stack}`,
    );
  });

  it("leaves out what is not an error, which may hold anything", () => {
    const error = Object.assign(
      new Error("boom", { cause: { password: "secret" } }),
      { parameters: ["<html>"] },
    );

    expect(describeError(error)).toBe(error.stack);
  });
});
