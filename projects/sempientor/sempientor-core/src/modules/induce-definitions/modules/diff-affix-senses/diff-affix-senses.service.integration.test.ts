import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { CheckpointerModule } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  clusterAffixSenses,
  splitWordsByAffix,
} from "../../../../../testing/affixes";
import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../testing/line-files";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../core/modules/ingestion/ingestion.service";
import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";
import { ClusterAffixSensesModule } from "../cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../cluster-affix-senses/cluster-affix-senses.service";

import { DiffAffixSensesModule } from "./diff-affix-senses.module";
import { DiffAffixSensesService } from "./diff-affix-senses.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/wiktionary/affix-sense-lexicon.jsonl",
);

/** The genuine dictionary entries for `un-` itself. */
const AFFIX_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/wiktionary/affix-entry-lexicon.jsonl",
);

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** The glosses the dictionary lists for `un-`, across its three entries. */
const UN_GLOSSES = 8;

// Each direction owns two dimensions, so directions are exactly orthogonal.
/** The first dimension each direction owns. */
const AXES = {
  agentive: 4,
  comparative: 3,
  negative: 0,
  other: 2,
  reversive: 1,
} as const;

/** A direction of meaning the test places a sense in. */
type Direction = keyof typeof AXES;

/** The direction a fixture sense is placed in, by word and sense position. */
function directionOf(lemma: string, position: number): Direction {
  switch (lemma) {
    case "newer": {
      return "comparative";
    }
    case "singer": {
      return "agentive";
    }
    case "unclear":
    case "undo": {
      return "reversive";
    }
    case "unfold": {
      return position < 2 ? "reversive" : "other";
    }
    case "unkind": {
      return position < 2 ? "negative" : "reversive";
    }
    case "unwrap": {
      return position < 2 ? "reversive" : "negative";
    }
    default: {
      return "negative";
    }
  }
}

/** A vector pointing along a direction, varied a little by `variation`. */
function vectorOf(direction: Direction, variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[AXES[direction]] = 1;
  vector[AXES[direction] + 10] = 0.05 * variation;

  return vector;
}

describe(DiffAffixSensesService, () => {
  let vectorsService: VectorsService;

  let database: DatabaseTestingModule;
  let service: DiffAffixSensesService;
  let wordLines: string[];
  let affixLines: string[];

  /** The stream of `lines`. */
  function stream(lines: string[]): Readable {
    return Readable.from(lines.map((line) => `${line}\n`));
  }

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
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));

    const words = await readFile(WORDS_FIXTURE, "utf8");
    const affixes = await readFile(AFFIX_FIXTURE, "utf8");

    wordLines = words.split("\n").filter(Boolean);
    affixLines = affixes.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        ClusterAffixSensesModule,
        DiffAffixSensesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(DiffAffixSensesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table senses, pronunciations, words cascade",
    );
    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(stream([...wordLines, ...affixLines]), "jsonl"),
      );
    await splitWordsByAffix(database.dataSource, [
      ["un", "prefix"],
      ["er", "suffix"],
    ]);

    const senses = await database.dataSource.query<
      { id: string; lemma: string; position: number }[]
    >(
      `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id
        order by w.lemma, s.position`,
    );

    // Hand-built vectors are the disclosed test input that makes two clusters.
    await database.dataSource.query(
      `update senses set embedding = v.vector::halfvec(${WIDTH}),
              embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
         from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
      [
        senses.map(({ id }) => id),
        senses.map(({ lemma, position }) =>
          vectorsService.vectorLiteral(
            vectorOf(directionOf(lemma, position), position),
          ),
        ),
        MODEL,
      ],
    );
    await clusterAffixSenses(database.module.get(ClusterAffixSensesService), {
      embeddingModel: MODEL,
    });
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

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
