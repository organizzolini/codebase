import _ from "lodash";
import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  IS_REDUCIBLE_METADATA,
  LETTER_ATTRIBUTE_KEYS,
} from "../../../../attributes.constants";
import { AttributesModule } from "../../../../attributes.module";
import { AttributesService } from "../../../../attributes.service";
import { LETTER_ORIENTATION_NAMES } from "../../../submatrix-utilities/modules/letter-utilities/letter.constants";

import { ROOTS } from "./attribute-definitions.constants";
import { AttributeDefinitionsModule } from "./attribute-definitions.module";
import { AttributeDefinitionsService } from "./attribute-definitions.service";

import type { AttributeDefinition } from "./attribute-definitions.types";

/** A count key's turning, and its `Count`. */
const TURNING_AND_COUNT = new RegExp(
  `(?:${LETTER_ORIENTATION_NAMES.toReversed().join("|")})(?=[A-Z][a-z]+Count$)|Count$`,
  "gu",
);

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
      .toSorted(
        (left, right) =>
          (bySlug.get(left.parentSlug ?? "")?.rank ?? 0) -
            (bySlug.get(right.parentSlug ?? "")?.rank ?? 0) ||
          left.rank - right.rank,
      )
      .map(({ slug }) => slug);

  /** Every letter form's slug, in the order of its first count's key. */
  const LETTER_FORMS = [
    ...new Set(
      LETTER_ATTRIBUTE_KEYS.toSorted().map((key) =>
        _.kebabCase(key.replaceAll(TURNING_AND_COUNT, "")),
      ),
    ),
  ];

  /** The attributes' definitions. */
  const fields = (): AttributeDefinition[] =>
    definitions.filter(({ level }) => level === "attribute");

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

  it("nests an attribute under a root, and a value under an attribute", () => {
    const parents = { attribute: "root", root: undefined, value: "attribute" };

    for (const { level, parentSlug } of definitions) {
      expect(bySlug.get(parentSlug ?? "")?.level).toBe(parents[level]);
    }
  });

  it("names the eight roots in order, none offered anywhere", () => {
    const roots = definitions.filter(({ level }) => level === "root");

    expect(
      roots.map(({ name, rank, slug }) => [rank, slug, name]),
    ).toStrictEqual([
      [1, "size", "Size"],
      [2, "drawn-lines", "Lines"],
      [3, "corners-and-turns", "Corners and turns"],
      [4, "junctions-and-ends", "Junctions and ends"],
      [5, "pieces", "Pieces"],
      [6, "repeating", "Repeating"],
      [7, "patterns", "Patterns"],
      [8, "letters", "Letters"],
    ]);
    for (const root of roots) {
      expect(root).toMatchObject({
        isFilterable: false,
        isFilterRequired: false,
        isGroupable: false,
        isGroupDefault: false,
        isSelectable: false,
        isSelectedDefault: false,
        isSortable: false,
        isSortedDefault: false,
        key: null,
        parentSlug: null,
        section: null,
        valueType: null,
      });
      expect(root.note).toMatch(/^[A-Z][^.]+\.$/u);
    }
  });

  it("places every attribute under exactly one root, ranked from 1", () => {
    const listed = [
      ...ROOTS.flatMap(({ attributes }) => attributes),
      ...LETTER_FORMS,
    ];

    expect(listed.toSorted()).toStrictEqual(
      fields()
        .map(({ slug }) => slug)
        .toSorted(),
    );
    expect(new Set(listed).size).toBe(listed.length);
    for (const { attributes, slug } of ROOTS) {
      const listedThere = slug === "letters" ? LETTER_FORMS : attributes;

      expect(
        fields()
          .filter(({ parentSlug }) => parentSlug === slug)
          .toSorted((left, right) => left.rank - right.rank)
          .map((field) => [field.rank, field.slug]),
      ).toStrictEqual(listedThere.map((name, index) => [index + 1, name]));
    }
  });

  it("gives only a letter a section, its script", () => {
    expect(
      definitions.filter(
        ({ parentSlug, section }) =>
          (parentSlug === "letters") !== (section !== null),
      ),
    ).toStrictEqual([]);
    expect(bySlug.get("ain-final-arabic")?.section).toBe("Arabic");
    expect(bySlug.get("yu-hangul")?.section).toBe("Hangul");
    expect(bySlug.get("yu-katakana")?.section).toBe("Katakana");
    expect(bySlug.get("unit-columns")?.name).toBe("Repeating Unit Columns");
  });

  it("kinds each attribute, and starts a required filter on rows at 4", () => {
    const ofKind = (kind: string): string[] =>
      definitions
        .filter(({ valueType }) => valueType === kind)
        .map(({ slug }) => slug);

    expect(ofKind("category")).toStrictEqual([
      "pattern",
      "comparison",
      "trait",
      ...LETTER_FORMS,
    ]);
    expect(ofKind("number")).toHaveLength(
      fields().length - 3 - LETTER_FORMS.length,
    );
    expect(
      definitions.flatMap(({ defaultValue, slug }) =>
        defaultValue === null ? [] : [[slug, defaultValue]],
      ),
    ).toStrictEqual([["rows", 4]]);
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

  it("makes each letter form a category, its sixteen turnings its values", () => {
    expect(LETTER_FORMS).toHaveLength(103);
    expect(LETTER_FORMS.slice(0, 3)).toStrictEqual([
      "a-latin",
      "ain-final-arabic",
      "ain-initial-arabic",
    ]);
    expect(LETTER_FORMS.indexOf("tu-soil-hanzi")).toBe(
      LETTER_FORMS.indexOf("tu-hanzi") + 1,
    );
    expect(bySlug.get("a-latin")).toMatchObject({
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: false,
      key: null,
      level: "attribute",
      name: "A Latin",
      note: "A: a closed end, a crossbar, and two legs, legs pointing south.",
      parentSlug: "letters",
      section: "Latin",
      valueType: "category",
    });
    for (const form of LETTER_FORMS) {
      expect(
        definitions
          .filter(({ parentSlug }) => parentSlug === form)
          .map(({ rank }) => rank)
          .toSorted((left, right) => left - right),
      ).toStrictEqual(
        LETTER_ORIENTATION_NAMES.map((_name, index) => index + 1),
      );
    }
    expect(bySlug.get("a-southeast-quarter-latin")).toMatchObject({
      isGroupable: false,
      key: "aSoutheastQuarterLatinCount",
      level: "value",
      name: "Southeast Quarter",
      note: "Turned a quarter clockwise.",
      parentSlug: "a-latin",
      rank: 2,
      section: null,
      value: null,
      valueType: null,
    });
    expect(bySlug.get("a-southeast-latin")?.note).toBe(
      "Drawn upright. Also reads as the Greek Α (alpha).",
    );
  });

  it("links a letter counted any number of times to its turning", () => {
    expect(service.linkSlug("aSoutheastQuarterLatinCount", 0)).toBeUndefined();
    for (const count of [1, 2, 7]) {
      expect(service.linkSlug("aSoutheastQuarterLatinCount", count)).toBe(
        "a-southeast-quarter-latin",
      );
    }
    expect(
      service.valueDefinition("a-southeast-quarter-latin"),
    ).toBeUndefined();
    expect(service.valueDefinition("a-latin-2")).toBeUndefined();
  });

  it("reads no letter in any expression tree", () => {
    const trees = JSON.stringify(
      definitions.map(({ expression }) => expression),
    );

    expect(
      LETTER_ATTRIBUTE_KEYS.filter((key) => trees.includes(`"${key}"`)),
    ).toStrictEqual([]);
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
