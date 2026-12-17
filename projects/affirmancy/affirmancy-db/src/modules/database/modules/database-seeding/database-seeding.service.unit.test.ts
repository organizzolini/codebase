import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DatabaseSeedingService } from "./database-seeding.service";

describe(DatabaseSeedingService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DatabaseSeedingService);

    expect(instance).toBeInstanceOf(DatabaseSeedingService);
  });

  describe("title case", () => {
    it.each([
      ["queen of cups", "Queen of Cups"],
      ["Wheel Of Fortune", "Wheel of Fortune"],
      ["the fool", "The Fool"],
      ["ace of wands", "Ace of Wands"],
      ["Lower back", "Lower Back"],
      ["strengthen", "Strengthen"],
      ["future in the past", "Future in the Past"],
      ["what to do on", "What to Do On"],
      ["up and up", "Up and Up"],
    ])("turns %s into %s", async (name, expectedTitle) => {
      const { instance } = await buildTestingModule(DatabaseSeedingService);

      expect(instance.toTitleCase(name)).toBe(expectedTitle);
    });

    it("keeps acronyms, numerals and proper nouns as given", async () => {
      const { instance } = await buildTestingModule(DatabaseSeedingService);

      expect(instance.toTitleCase("The MC and 3rd House of McDonald")).toBe(
        "The MC and 3rd House of McDonald",
      );
    });

    it("capitalizes after an opening parenthesis and a hyphen", async () => {
      const { instance } = await buildTestingModule(DatabaseSeedingService);

      expect(instance.toTitleCase("kether (crown)")).toBe("Kether (Crown)");
      expect(instance.toTitleCase("self-care")).toBe("Self-Care");
    });
  });
});
