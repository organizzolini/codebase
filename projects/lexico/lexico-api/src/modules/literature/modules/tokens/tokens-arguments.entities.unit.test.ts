import { describe, expect, it } from "vitest";

import { TokenConnectionType } from "./token.entities";
import { TokensArguments } from "./tokens-arguments.entities";

describe("token arguments and entities suite", () => {
  it("constructs and instantiates the token argument class", () => {
    expect.hasAssertions();

    const tokensArgs = new TokensArguments();
    tokensArgs.first = 10;
    tokensArgs.after = "cursor-1";
    tokensArgs.last = 5;
    tokensArgs.before = "cursor-0";
    tokensArgs.lineId = "line-1";

    expect(tokensArgs.first).toBe(10);
    expect(tokensArgs.after).toBe("cursor-1");
    expect(tokensArgs.last).toBe(5);
    expect(tokensArgs.before).toBe("cursor-0");
    expect(tokensArgs.lineId).toBe("line-1");
  });

  it("defines the token connection type", () => {
    expect.hasAssertions();
    expect(TokenConnectionType).toBeDefined();
  });
});
