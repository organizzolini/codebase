import { describe, expect, it } from "vitest";

import { forwardFailureMessage } from "./postgresql-port-forward.constants";

describe(forwardFailureMessage, () => {
  it("says the forward was not ready in time", () => {
    expect(forwardFailureMessage({ kind: "timeout" }, "")).toContain(
      "not ready after 15 seconds",
    );
  });

  it("carries the error that stopped kubectl from starting", () => {
    expect(
      forwardFailureMessage(
        { detail: "spawn kubectl ENOENT", kind: "error" },
        "",
      ),
    ).toContain("spawn kubectl ENOENT");
  });

  it("carries what kubectl printed when it closed", () => {
    expect(
      forwardFailureMessage({ code: 1, kind: "closed" }, "unable to listen\n"),
    ).toContain("unable to listen");
  });

  it("falls back to the exit code when kubectl printed nothing", () => {
    expect(forwardFailureMessage({ code: 1, kind: "closed" }, "")).toContain(
      "exit code 1",
    );
  });
});
