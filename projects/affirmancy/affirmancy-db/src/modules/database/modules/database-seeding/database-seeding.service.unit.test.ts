import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DatabaseSeedingService } from "./database-seeding.service";

describe(DatabaseSeedingService, () => {
  let service: DatabaseSeedingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(DatabaseSeedingService));
  });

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
      ["  Spaced   Out!  ", "spaced-out"],
      ["Ace--of__Wands", "ace-of-wands"],
      ["Third Eye Chakra (Ajna)", "third-eye-chakra-ajna"],
      ["Rank 10 & 11", "rank-10-11"],
    ])("turns %s into %s", (name, expectedSlug) => {
      expect(service.slugify(name)).toBe(expectedSlug);
    });

    it("returns an empty slug when nothing alphanumeric remains", () => {
      expect(service.slugify("!!!")).toBe("");
    });

    it("is idempotent", () => {
      expect(service.slugify(service.slugify("Wheel of Fortune"))).toBe(
        "wheel-of-fortune",
      );
    });
  });
});
