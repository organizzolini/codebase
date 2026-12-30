import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  directionOf,
  vectorOf,
} from "../../../../../testing/controlled-directions";
import {
  clusterAffixSenses,
  splitWordsByAffix,
} from "../../../../../testing/database/affixes";
import { placeSenses } from "../../../../../testing/database/embeddings";
import { ingestLines } from "../../../../../testing/database/lexicon";
import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../../../testing/database/sempientor-database";
import {
  readFixtureLines,
  removeLineFiles,
} from "../../../../../testing/line-files";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { ClusterAffixSensesModule } from "../cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../cluster-affix-senses/cluster-affix-senses.service";

import { DiffAffixSensesModule } from "./diff-affix-senses.module";
import { DiffAffixSensesService } from "./diff-affix-senses.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

/** The glosses the dictionary lists for `un-`, across its three entries. */
const UN_GLOSSES = 8;

describe(DiffAffixSensesService, () => {
  let database: DatabaseTestingModule;
  let service: DiffAffixSensesService;
  let wordLines: string[];
  let affixLines: string[];

  /** Writes the definitions of the two induced senses of `un-`, by position. */
  async function define(
    reversive: null | string,
    negative: null | string,
  ): Promise<void> {
    await database.dataSource.query(
      `update morpheme_senses set definition = case position when 0 then $1 else $2 end
        where morpheme_id = (select id from morphemes where form = 'un' and kind = 'prefix')`,
      [reversive, negative],
    );
  }

  beforeAll(async () => {
    wordLines = await readFixtureLines("wiktionary/affix-sense-lexicon.jsonl");
    affixLines = await readFixtureLines("wiktionary/affix-entry-lexicon.jsonl");
    database = await startSempientorDatabase(
      IngestionModule,
      ClusterAffixSensesModule,
      DiffAffixSensesModule,
    );
    service = database.module.get(DiffAffixSensesService);
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table senses, pronunciations, words cascade",
    );
    await ingestLines(database, [...wordLines, ...affixLines]);
    await splitWordsByAffix(database.dataSource, [
      ["un", "prefix"],
      ["er", "suffix"],
    ]);

    await placeSenses(database, MODEL, (lemma, position) =>
      vectorOf(directionOf(lemma, position), position),
    );
    await clusterAffixSenses(database.module.get(ClusterAffixSensesService), {
      embeddingModel: MODEL,
    });
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  it("pairs each induced sense with the dictionary gloss it agrees with and reports the rest", async () => {
    expect.hasAssertions();

    await define("reverses an action", "not");

    const { affixes, agreeing, diverging } = await service.diffAffixSenses();
    const un = affixes.find(({ form }) => form === "un");

    expect(affixes.map(({ form }) => form)).toStrictEqual(["un"]);
    expect(un).toMatchObject({
      dictionarySenses: UN_GLOSSES,
      diverges: true,
      inducedSenses: 2,
      kind: "prefix",
      undefinedSenses: 0,
      unmatchedInduced: [],
    });
    expect(
      un?.matches.map(({ dictionaryGloss, inducedPosition }) => [
        inducedPosition,
        dictionaryGloss,
      ]),
    ).toStrictEqual([
      [1, "not"],
      [0, "the inverse of a specified action"],
    ]);
    expect(un?.unmatchedDictionary).toHaveLength(UN_GLOSSES - 2);
    expect(un?.unmatchedDictionary).toContain("lack of");
    expect({ agreeing, diverging }).toStrictEqual({
      agreeing: 0,
      diverging: 1,
    });
  });

  it("reports an induced definition no dictionary gloss agrees with", async () => {
    expect.hasAssertions();

    await define("reverses an action", "relating to bananas");

    const { affixes } = await service.diffAffixSenses();
    const [un] = affixes;

    expect(un?.matches).toHaveLength(1);
    expect(un?.unmatchedInduced).toStrictEqual([
      { definition: "relating to bananas", position: 1 },
    ]);
  });

  it("leaves a sense without a definition out of the comparison and counts it", async () => {
    expect.hasAssertions();

    await define("reverses an action", null);

    const { affixes } = await service.diffAffixSenses();
    const [un] = affixes;

    expect(un).toMatchObject({ inducedSenses: 2, undefinedSenses: 1 });
    expect(un?.matches).toHaveLength(1);
    expect(un?.unmatchedInduced).toStrictEqual([]);
  });

  it("reports an affix the dictionary has no entry for as wholly divergent", async () => {
    expect.hasAssertions();

    await define("reverses an action", "not");
    await database.dataSource.query("delete from words where lemma = 'un-'");

    const { affixes } = await service.diffAffixSenses();
    const [un] = affixes;

    expect(un).toMatchObject({
      dictionarySenses: 0,
      diverges: true,
      matches: [],
    });
    expect(un?.unmatchedInduced).toHaveLength(2);
  });

  it("narrows to the affix asked for and reports nothing for one it does not have", async () => {
    expect.hasAssertions();

    await define("reverses an action", "not");

    const wanted = await service.diffAffixSenses({
      form: "un",
      kind: "prefix",
    });
    const other = await service.diffAffixSenses({ form: "er" });

    expect(wanted.affixes).toHaveLength(1);
    expect(other).toStrictEqual({ affixes: [], agreeing: 0, diverging: 0 });
  });

  it("counts an affix whose senses all pair off as agreeing", async () => {
    expect.hasAssertions();

    await define("reverses an action", "not");
    await database.dataSource.query(
      `delete from senses where word_id in (select id from words where lemma = 'un-')
          and gloss not in ('not', 'the inverse of a specified action')`,
    );

    const { agreeing, diverging } = await service.diffAffixSenses();

    expect({ agreeing, diverging }).toStrictEqual({
      agreeing: 1,
      diverging: 0,
    });
  });

  it("rejects an unknown input field", async () => {
    await expect(
      service.diffAffixSenses({ unknown: true } as never),
    ).rejects.toBeInstanceOf(ZodError);
  });
});
