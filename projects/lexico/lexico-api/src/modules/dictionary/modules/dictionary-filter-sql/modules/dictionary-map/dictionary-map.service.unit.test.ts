import { describe, expect, it } from "vitest";

import { compileFilter, QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DICTIONARY_ATTRIBUTES } from "../../../attributes/attributes.constants";

import { DictionaryMapService } from "./dictionary-map.service";

import type { DictionaryRelation } from "./dictionary-map.types";
import type {
  QuerySqlCondition,
  QuerySqlMap,
  QuerySqlStorage,
} from "@codebase/persistence";

/** The condition an attribute's flags put on a value. */
function flag(map: QuerySqlMap, field: string, value: string): string {
  const storage: QuerySqlStorage | undefined = map.read(field);

  return storage?.kind === "flags" ? storage.columnOf(value) : "";
}

describe(DictionaryMapService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryMapService);

    expect(instance).toBeInstanceOf(DictionaryMapService);
  });

  const condition: QuerySqlCondition = {
    field: "lemma",
    operator: "is",
    values: ["amo"],
  };

  async function mapOf(
    fields: readonly string[] = [],
    relations = new Map<QuerySqlCondition, DictionaryRelation>(),
  ): Promise<QuerySqlMap> {
    const { instance } = await buildTestingModule(DictionaryMapService);

    return instance.mapOf(fields, relations);
  }

  it("stores every discrete attribute as flags, in menu order", async () => {
    const map = await mapOf();

    for (const { options, slug } of DICTIONARY_ATTRIBUTES) {
      if (!options) continue;
      expect(map.read(slug)).toMatchObject({
        kind: "flags",
        values: options.map((option) => option.slug),
      });
    }
  });

  it("compares a column with the stored value as a constant", async () => {
    const map = await mapOf();

    expect(flag(map, "part-of-speech", "proper-noun")).toBe(
      `lexemes."part_of_speech" = 'properNoun'`,
    );
    expect(flag(map, "degree", "positive")).toBe(
      `case when inflections."type" in ('adjective', 'adverb') then inflections."degree" end = 'positive'`,
    );
    expect(() => flag(map, "degree", "purple")).toThrow("degree/purple");
  });

  it("reads live lemmas and only the joins its fields read", async () => {
    const { items } = await mapOf(["first-letter", "text"]);

    expect(items.from).toBe(
      "(select * from lexemes where deleted_at is null) as lexemes",
    );

    const { items: joined } = await mapOf(["gender", "degree", "frequency"]);

    expect(joined.from.match(/left join inflections /g)).toHaveLength(1);
    expect(joined.from).toContain(") as ranks on ranks.id = lexemes.id");
  });

  it("joins scored matches once, and only looks others up", async () => {
    const [first, second] = [{ ...condition }, { ...condition }];
    const map = await mapOf(
      ["lemma"],
      new Map([
        [condition, { isScored: false, name: `"common_1"` }],
        [first, { isScored: true, name: `"common_2"` }],
        [second, { isScored: true, name: `"common_2"` }],
      ]),
    );
    const binder = new QuerySqlBinder();
    const filtered = [
      await compileFilter({ condition }, map, binder),
      await compileFilter({ condition: first }, map, binder),
    ];

    expect(filtered).toStrictEqual([
      `coalesce(lexemes.id in (select lexeme_id from "common_1"), false)`,
      `coalesce("common_2".lexeme_id is not null, false)`,
    ]);
    expect(map.items.from).toBe(
      `(select * from lexemes where deleted_at is null) as lexemes left join "common_2" on "common_2".lexeme_id = lexemes.id`,
    );
  });

  it("knows no other attribute", async () => {
    const map = await mapOf();

    expect(map.read("etymology")).toBeUndefined();
  });

  it("gives an attribute's value as text, empty for none", async () => {
    const { instance } = await buildTestingModule(DictionaryMapService);

    expect(instance.expressionOf("first-letter")).toStrictEqual({
      joins: [],
      value: `coalesce(lexemes."first_letter", '')`,
    });
    expect(instance.expressionOf("frequency").joins).toHaveLength(1);
    expect(() => instance.expressionOf("lemma")).toThrow("lemma");
  });
});
