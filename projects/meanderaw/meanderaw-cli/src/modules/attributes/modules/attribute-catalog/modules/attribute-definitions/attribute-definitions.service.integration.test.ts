import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IS_REDUCIBLE_METADATA } from "../../../../attributes.constants";
import { AttributesModule } from "../../../../attributes.module";
import { AttributesService } from "../../../../attributes.service";

import { AttributeDefinitionsModule } from "./attribute-definitions.module";
import { AttributeDefinitionsService } from "./attribute-definitions.service";

import type { AttributeDefinition } from "./attribute-definitions.types";

/** Every definition of the whole, real catalog. */
describe(AttributeDefinitionsService, () => {
  /** Every measured attribute's metadata, and `isReducible`'s. */
  let catalog: readonly { readonly key: string; readonly valueType: string }[];
  let definitions: readonly AttributeDefinition[];
  let service: AttributeDefinitionsService;
  let bySlug: Map<string, AttributeDefinition>;

  /** The slugs whose definition holds `flag`, in rank order. */
  const holding = (
    flag:
      | "isFilterRequired"
      | "isGroupDefault"
      | "isSelectedDefault"
      | "isSortedDefault",
  ): string[] =>
    definitions
      .filter((definition) => definition[flag])
      .toSorted((left, right) => left.rank - right.rank)
      .map(({ slug }) => slug);

  /** The fields' slugs beneath which a definition sits. */
  const fields = (): AttributeDefinition[] =>
    definitions.filter(({ parentSlug }) => parentSlug === null);

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      AttributeDefinitionsService,
      {
        imports: [
          AttributeDefinitionsModule,
          AttributesModule,
          CodeModule,
          MatrixModule,
        ],
      },
    );
    await module.init();

    service = instance;
    catalog = [
      ...module.get(AttributesService, { strict: false }).metadata(),
      IS_REDUCIBLE_METADATA,
    ];
    definitions = service.definitions();
    bySlug = new Map(
      definitions.map((definition) => [definition.slug, definition]),
    );
  });

  it("gives every key, and rows and columns, one attribute", () => {
    const keys = definitions.flatMap(({ key }) => key ?? []);

    expect(keys.toSorted()).toStrictEqual(
      [...catalog.map(({ key }) => key), "columns", "rows"].toSorted(),
    );
  });

  it("gives every attribute a unique kebab case slug", () => {
    expect(bySlug.size).toBe(definitions.length);
    expect(
      definitions.filter(
        ({ slug }) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(slug),
      ),
    ).toStrictEqual([]);
  });

  it("never names an attribute like a value of another", () => {
    expect(
      definitions.filter(
        ({ slug }) => service.valueDefinition(slug) !== undefined,
      ),
    ).toStrictEqual([]);
  });

  it("nests every value one level beneath a field, which has no value", () => {
    for (const { parentSlug } of definitions) {
      expect(
        parentSlug === null ? null : bySlug.get(parentSlug)?.parentSlug,
      ).toBeNull();
    }
  });

  it("lists fields under at most twelve sections, letters by script", () => {
    const sections = new Set(fields().map(({ section }) => section));

    expect(sections).not.toContain(null);
    expect(sections.size).toBeLessThanOrEqual(12);
    expect(bySlug.get("ain-final-southeast-arabic-count")?.section).toBe(
      "Arabic",
    );
    expect(bySlug.get("yu-southeast-hangul-count")?.section).toBe("Hangul");
    expect(bySlug.get("yu-southeast-katakana-count")?.section).toBe("Katakana");
    expect(bySlug.get("rows")?.section).toBe("Size");
    expect(bySlug.get("unit-columns")?.name).toBe("Repeating Unit Columns");
  });

  it("puts every comparison, pattern and other trait beneath its field", () => {
    const under = (slug: string): number =>
      definitions.filter(({ parentSlug }) => parentSlug === slug).length;

    expect(under("comparison")).toBe(20);
    expect(under("pattern")).toBe(18);
    expect(under("trait")).toBe(
      catalog.filter(({ valueType }) => valueType === "boolean").length - 38,
    );
    expect(bySlug.get("arcade")?.name).toBe("Arcade");
    expect(bySlug.get("reducible")?.parentSlug).toBe("trait");
  });

  it("sets each flag from the attribute's own metadata", () => {
    expect(holding("isFilterRequired")).toStrictEqual(["rows"]);
    expect(holding("isGroupDefault")).toStrictEqual(["pattern"]);
    expect(holding("isSelectedDefault")).toStrictEqual([
      "rows",
      "columns",
      "pattern",
    ]);
    expect(holding("isSortedDefault")).toStrictEqual(["rows", "columns"]);
    expect(bySlug.get("arcade")).toMatchObject({
      isFilterable: true,
      isGroupable: false,
      isSelectable: true,
      isSortable: false,
    });
    expect(bySlug.get("pattern")).toMatchObject({
      isGroupable: true,
      isSortable: false,
    });
    expect(bySlug.get("dot-count")).toMatchObject({
      isGroupable: true,
      isSortable: true,
    });
  });

  it("gives a tree to a combined attribute and to no measured one", () => {
    expect(bySlug.get("density")?.expression).not.toBeNull();
    expect(bySlug.get("arcade")?.expression).not.toBeNull();
    expect(bySlug.get("dot-count")?.expression).toBeNull();
    expect(bySlug.get("unit-columns")?.expression).toBeNull();
    expect(
      definitions.filter(({ expression }) => expression !== null),
    ).toHaveLength(44);
  });
});
