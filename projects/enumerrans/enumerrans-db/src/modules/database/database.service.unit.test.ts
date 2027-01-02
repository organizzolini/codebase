import { describe, expect, it } from "vitest";

import { expectNaturalKeys } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DatabaseService } from "./database.service";

describe(DatabaseService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DatabaseService);

    expect(instance).toBeInstanceOf(DatabaseService);
  });

  describe("entities", () => {
    it("gives every entity with a surrogate id a natural key", () => {
      expect(() => {
        expectNaturalKeys(DATABASE_ENTITIES);
      }).not.toThrow();
    });
  });
});
