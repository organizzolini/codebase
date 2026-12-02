import { describe, expect, it } from "vitest";

import { stderrOf } from "./deployment.utilities";

describe(stderrOf, () => {
  it("returns what the command wrote", () => {
    expect.hasAssertions();

    expect(stderrOf({ stderr: "api down" })).toBe("api down");
  });

  it("returns the reason a command never ran when it wrote nothing", () => {
    expect.hasAssertions();

    expect(
      stderrOf({
        failure: { code: "ENOENT", message: "spawn npm ENOENT" },
        stderr: "",
      }),
    ).toBe("spawn npm ENOENT");
  });

  it("follows what the command wrote with why it was stopped", () => {
    expect.hasAssertions();

    expect(
      stderrOf({
        failure: { message: "terminated by signal SIGTERM" },
        stderr: "oops\n",
      }),
    ).toBe("oops\nterminated by signal SIGTERM");
  });
});
