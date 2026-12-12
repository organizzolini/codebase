import { describe, expect, it } from "vitest";

import { expectNaturalKeys } from "@codebase/persistence/testing";

import { DATABASE_ENTITIES } from "./data-source.constants";

describe("dATABASE_ENTITIES", () => {
  it("gives every entity with a surrogate id a natural key", () => {
    expect(() => {
      expectNaturalKeys(DATABASE_ENTITIES);
    }).not.toThrow();
  });
});
