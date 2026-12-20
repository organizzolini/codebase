import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DatabaseSeedingService } from "./database-seeding.service";

describe(DatabaseSeedingService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DatabaseSeedingService);

    expect(instance).toBeInstanceOf(DatabaseSeedingService);
  });

  describe("slugify", () => {
    it.each([
      ["Queen of Cups", "queen-of-cups"],
      ["The Fool", "the-fool"],
      ["Kether (Crown)", "kether-crown"],
      ["Café au Lait", "cafe-au-lait"],
    ])("turns %s into %s", async (name, expectedSlug) => {
      const { instance } = await buildTestingModule(DatabaseSeedingService);

      expect(instance.slugify(name)).toBe(expectedSlug);
    });
  });
});
