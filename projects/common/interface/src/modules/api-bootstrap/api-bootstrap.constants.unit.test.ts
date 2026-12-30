import { describe, expect, it } from "vitest";

import { corsOriginsSchema } from "./api-bootstrap.constants";

describe(corsOriginsSchema, () => {
  it.each<[string, string | undefined, string | undefined, string[]]>([
    ["no origin when unset", undefined, undefined, []],
    ["its default when unset", "*", undefined, ["*"]],
    ["the origins listed, over its default", "*", "a", ["a"]],
    ["each origin, trimmed, without blanks", undefined, " a, ,b,", ["a", "b"]],
  ])("reads %s", (_case, defaultOrigins, origins, expected) => {
    expect(corsOriginsSchema(defaultOrigins).parse(origins)).toStrictEqual(
      expected,
    );
  });
});
