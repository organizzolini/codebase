import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicsModule } from "../../../characteristics/characteristics.module";
import { CharacteristicsService } from "../../../characteristics/characteristics.service";

import { TagDefinitionsService } from "./tag-definitions.service";

import type { TagDefinition } from "./tag-definitions.types";
import type { CharacteristicRecord } from "@codebase/meanderaw-db";

/** Every definition of the whole, real catalog. */
describe(TagDefinitionsService, () => {
  let catalog: readonly CharacteristicRecord[];
  let definitions: readonly TagDefinition[];
  let service: TagDefinitionsService;
  let bySlug: Map<string, TagDefinition>;

  /** A slug's ancestors, nearest first. */
  const ancestors = (slug: string): string[] => {
    const parent = bySlug.get(slug)?.parentSlug;
    return parent === undefined || parent === null
      ? []
      : [parent, ...ancestors(parent)];
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      TagDefinitionsService,
      { imports: [CharacteristicsModule, CodeModule, MatrixModule] },
    );
    await module.init();

    service = instance;
    catalog = module.get(CharacteristicsService, { strict: false }).catalog();
    definitions = service.definitions();
    bySlug = new Map(
      definitions.map((definition) => [definition.slug, definition]),
    );
  });

  it("gives every key, and rows and columns, one place", () => {
    const keys = definitions.flatMap(({ key }) => key ?? []);

    expect(keys.toSorted()).toStrictEqual(
      [...catalog.map(({ key }) => key), "columns", "rows"].toSorted(),
    );
  });

  it("gives every attribute and group a unique slug", () => {
    expect(bySlug.size).toBe(definitions.length);
  });

  it("never names an attribute or group like a value of another", () => {
    const lookalikes = definitions.filter(
      ({ slug }) => service.valueDefinition(slug) !== undefined,
    );

    expect(lookalikes).toStrictEqual([]);
    expect(
      definitions.filter(({ slug }) => /-[\d.]+$/u.test(slug)),
    ).toStrictEqual([]);
  });

  it("names every parent, which is never itself a number", () => {
    for (const { parentSlug } of definitions) {
      expect(parentSlug === null ? "group" : bySlug.get(parentSlug)?.kind).toBe(
        "group",
      );
    }
  });

  it("nests an Ain variant under Ain, under Arabic, under Letters", () => {
    expect(ancestors("ain-final-southeast-arabic-count")).toStrictEqual([
      "ain-arabic",
      "arabic",
      "letters",
    ]);
    expect(ancestors("ain-medial-northwest-half-arabic-count")).toStrictEqual([
      "ain-arabic",
      "arabic",
      "letters",
    ]);
    expect(bySlug.get("ain-arabic")?.name).toBe("Ain");
  });

  it("keeps the two letters spelled yu apart", () => {
    expect(ancestors("yu-southeast-hangul-count")[0]).toBe("yu-hangul");
    expect(ancestors("yu-southeast-katakana-count")[0]).toBe("yu-katakana");
  });

  it("puts every comparison under Comparisons and every pattern under Patterns", () => {
    const under = (slug: string): number =>
      definitions.filter(({ parentSlug }) => parentSlug === slug).length;

    expect(under("comparisons")).toBe(
      catalog.filter(({ category }) => category === "comparison").length,
    );
    expect(under("patterns")).toBe(
      catalog.filter(({ isPattern }) => isPattern).length,
    );
    expect(bySlug.get("arcade")?.name).toBe("Arcade");
  });

  it("describes a number from its catalog row, and requires rows alone", () => {
    const row = catalog.find(({ key }) => key === "dotCount");

    expect(bySlug.get("dot-count")).toStrictEqual({
      documentationUrl: row?.documentationUrl,
      formula: row?.formula,
      key: "dotCount",
      kind: "number",
      name: row?.name,
      note: row?.description,
      parentSlug: null,
      path: "dot-count",
      slug: "dot-count",
      value: null,
    });
    expect(bySlug.get("closed-loop")?.kind).toBe("flag");
    expect(bySlug.get("rows")?.kind).toBe("number");
  });
});
