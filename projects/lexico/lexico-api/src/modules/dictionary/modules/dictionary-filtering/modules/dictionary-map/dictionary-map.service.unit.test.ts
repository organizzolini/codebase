import { beforeAll, describe, expect, it } from "vitest";

import {
  QuerySqlBinder,
  QuerySqlEntityService,
  QuerySqlFilteringService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryErrorsService } from "../../../../../queries/modules/query-errors/query-errors.service";
import { DICTIONARY_ATTRIBUTES } from "../../../attributes/attributes.constants";

import { DictionaryMapService } from "./dictionary-map.service";

import type { DictionaryRelation } from "./dictionary-map.types";
import type {
  QuerySqlCondition,
  QuerySqlMap,
  QuerySqlStorage,
} from "@codebase/persistence";

const PROVIDERS = [QueryErrorsService];

/** The condition an attribute's flags put on a value. */
function flag(map: QuerySqlMap, field: string, value: string): string {
  const storage: QuerySqlStorage | undefined = map.read(field);

  return storage?.kind === "flags" ? storage.columnOf(value) : "";
}

describe(DictionaryMapService, () => {
  let querySqlFilteringService: QuerySqlFilteringService;

  beforeAll(async () => {
    ({ instance: querySqlFilteringService } = await buildTestingModule(
      QuerySqlFilteringService,
      { providers: [QuerySqlEntityService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryMapService, {
      providers: PROVIDERS,
    });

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
    const { instance } = await buildTestingModule(DictionaryMapService, {
      providers: PROVIDERS,
    });

    return instance.mapOf(fields, relations, () => "scored");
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
      await querySqlFilteringService.compileFilter({ condition }, map, binder),
      await querySqlFilteringService.compileFilter(
        { condition: first },
        map,
        binder,
      ),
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

  it("breaks ties by the alphabetical lemma, the lemma, then the id", async () => {
    const { items, ties } = await mapOf();

    expect(ties).toStrictEqual([
      "lexemes.alphabetical",
      "lexemes.lemma",
      items.id,
    ]);
  });

  it.each([
    ["sort:lemma", "lexemes.lemma"],
    ["sort:score", "scored"],
    ["sort:uses", "lexemes.frequency"],
  ])("sorts by %s without a join", async (slug, term) => {
    const map = await mapOf([slug]);
    const storage = map.read(slug);
    const binder = new QuerySqlBinder();

    expect(storage?.kind === "custom" && storage.sortKey?.(binder)).toBe(term);
    expect(map.items.from).not.toContain("join");
  });

  it("sorts alphabetically as it breaks ties", async () => {
    const map = await mapOf();
    const storage = map.read("sort:alphabetical");

    expect(
      storage?.kind === "custom" && storage.sortKey?.(new QuerySqlBinder()),
    ).toBe(map.ties[0]);
  });
});
