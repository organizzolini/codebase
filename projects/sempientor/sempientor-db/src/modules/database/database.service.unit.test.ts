import { describe, expect, it } from "vitest";

import { expectNaturalKeys } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DatabaseService } from "./database.service";
import { SemanticGap } from "./modules/survey/semantic-gap.entities";

describe(DatabaseService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DatabaseService);

    expect(instance).toBeInstanceOf(DatabaseService);
  });

  describe("entities", () => {
    it("gives every entity but the semantic gap a natural key", () => {
      // 🕳️ A cell's identity sits inside its JSON, where no key column reaches it.
      const keyed = DATABASE_ENTITIES.filter(
        (entity) => entity !== SemanticGap,
      );

      expect(() => {
        expectNaturalKeys(keyed);
      }).not.toThrow();
    });
  });
});
