import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DiscoverAffixesService } from "./discover-affixes.service";

const service = new DiscoverAffixesService(createMock<DataSource>());

describe(DiscoverAffixesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DiscoverAffixesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(DiscoverAffixesService);
  });

  describe("discover affixes utilities", () => {
    describe("restoredStems", () => {
      it("restores a silent e: bak becomes bake", () => {
        expect(service.restoredStems("bak", "suffix")).toContain("bake");
      });

      it("undoubles a consonant: napp becomes nap", () => {
        expect(service.restoredStems("napp", "suffix")).toContain("nap");
      });

      it("turns a final i into y: happi becomes happy", () => {
        expect(service.restoredStems("happi", "suffix")).toContain("happy");
      });

      it("keeps the stem itself first, so kind stays kind", () => {
        expect(service.restoredStems("kind", "suffix")[0]).toBe("kind");
      });

      it("lists the candidates in order without repeating one", () => {
        expect(service.restoredStems("napp", "suffix")).toStrictEqual([
          "napp",
          "nappe",
          "nap",
        ]);
        expect(service.restoredStems("bak", "suffix")).toStrictEqual([
          "bak",
          "bake",
        ]);
      });

      it("leaves a prefix's stem alone", () => {
        expect(service.restoredStems("bak", "prefix")).toStrictEqual(["bak"]);
      });
    });
  });
});
