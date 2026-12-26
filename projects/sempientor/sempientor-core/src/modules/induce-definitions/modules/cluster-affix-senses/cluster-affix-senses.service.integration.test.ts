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

import { splitWordsByAffix } from "../../../../../testing/affix-splits";
import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../testing/line-files";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../core/modules/ingestion/ingestion.service";
import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";

import { ClusterAffixSensesModule } from "./cluster-affix-senses.module";
import { ClusterAffixSensesService } from "./cluster-affix-senses.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/wiktionary/affix-sense-lexicon.jsonl",
);

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** The senses the nine fixture words have, and the occurrences of `un-`. */
const SENSE_COUNT = 28;

const UN_WORDS = 7;

// Each direction owns two dimensions, so directions are exactly orthogonal and
// a sense's second dimension only varies it within its own direction.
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

/** One stored sense of the morpheme and the words that hold it. */
interface Stored {
  definition: null | string;
  id: string;
  inducedModel: null | string;
  lemmas: string[];
  position: number;
}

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
    // Two senses each way: the tie goes to the earliest sense.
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

describe(ClusterAffixSensesService, () => {
  let vectorsService: VectorsService;

  let service: ClusterAffixSensesService;
  let database: DatabaseTestingModule;
  let lines: string[];
  let senseIds: { id: string; lemma: string; position: number }[];

  /** The stream of fixture lines. */
  function stream(): Readable {
    return Readable.from(lines.map((line) => `${line}\n`));
  }

  /** Gives every fixture sense its controlled vector, under the model unless overridden. */
  async function place(
    modelOf: (lemma: string) => null | string = () => MODEL,
    directionFor: (lemma: string, position: number) => Direction = directionOf,
  ): Promise<void> {
    const rows = senseIds.map(({ id, lemma, position }) => ({
      id,
      model: modelOf(lemma),
      vector: vectorsService.vectorLiteral(
        vectorOf(directionFor(lemma, position), position),
      ),
    }));

    await database.dataSource.query(
      `update senses set embedding = case when v.model is null then null else v.vector::halfvec(${WIDTH}) end,
              embedding_model = v.model,
              embedding_dimensions = case when v.model is null then null else ${WIDTH} end,
              embedding_version = case when v.model is null then null else 'test' end
         from unnest($1::uuid[], $2::text[], $3::text[]) as v(id, model, vector)
        where senses.id = v.id`,
      [
        rows.map(({ id }) => id),
        rows.map(({ model }) => model),
        rows.map(({ vector }) => vector),
      ],
    );
  }

  /** The stored senses of an affix, in position order, with their words. */
  async function storedOf(form: string, kind: string): Promise<Stored[]> {
    const rows = await database.dataSource.query<
      {
        definition: null | string;
        id: string;
        inducedModel: null | string;
        lemmas: string[];
        position: number;
      }[]
    >(
      `select s.id, s.position, s.definition, s.induced_model as "inducedModel",
              coalesce(array_agg(w.lemma order by w.lemma)
                       filter (where w.id is not null), array[]::text[]) as lemmas
         from morpheme_senses s
         join morphemes e on e.id = s.morpheme_id
         left join morpheme_sense_members t on t.sense_id = s.id
         left join word_morphemes l on l.id = t.word_morpheme_id
         left join words w on w.id = l.word_id
        where e.form = $1 and e.kind = $2
        group by s.id order by s.position`,
      [form, kind],
    );

    return rows;
  }

  /** Gives a stored sense a definition, the way a later task does. */
  async function storeDefinition(
    id: string,
    definition: string,
  ): Promise<void> {
    await database.dataSource.query(
      `update morpheme_senses set definition = $2, induced_model = 'test/model',
              induced_version = 'test' where id = $1`,
      [id, definition],
    );
  }

  /** Each occurrence of `un-` with the word it is in, the chosen sense's word and its position. */
  async function assignmentsOfUn(): Promise<
    {
      chosenLemma: null | string;
      chosenPosition: null | number;
      lemma: string;
      sensePosition: number;
    }[]
  > {
    return database.dataSource.query(
      `select w.lemma, ms.position as "sensePosition", cw.lemma as "chosenLemma",
              cs.position as "chosenPosition"
         from morpheme_sense_members t
         join morpheme_senses ms on ms.id = t.sense_id
         join word_morphemes l on l.id = t.word_morpheme_id
         join words w on w.id = l.word_id
         left join senses cs on cs.id = t.word_sense_id
         left join words cw on cw.id = cs.word_id
        order by w.lemma`,
    );
  }

  /** Gives every sense of a word the same hand-made vector, under the model. */
  async function placeWord(lemma: string, vector: number[]): Promise<void> {
    await database.dataSource.query(
      `update senses set embedding = $2::halfvec(${WIDTH})
        where word_id = (select id from words where lemma = $1)`,
      [lemma, vectorsService.vectorLiteral(vector)],
    );
  }

  beforeAll(async () => {
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));

    const text = await readFile(FIXTURE, "utf8");

    lines = text.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        ClusterAffixSensesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ClusterAffixSensesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table senses, pronunciations, words cascade",
    );
    const ingestService = database.module.get(IngestionService);

    await ingestService.ingestFile(await writeStreamFile(stream(), "jsonl"));
    await splitWordsByAffix(database.dataSource, [
      ["un", "prefix"],
      ["er", "suffix"],
    ]);
    senseIds = await database.dataSource.query<
      { id: string; lemma: string; position: number }[]
    >(
      `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id
        order by w.lemma, s.position`,
    );
    await place();
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("starts from the fixture's genuine senses", () => {
    expect(senseIds).toHaveLength(SENSE_COUNT);
  });

  it("induces senses for a discovered affix that no dictionary entry declares", async () => {
    expect.hasAssertions();

    await expect(
      database.dataSource.query(
        `select in_wiktionary as attested from morphemes where form = 'un' and kind = 'prefix'`,
      ),
    ).resolves.toStrictEqual([{ attested: false }]);

    await service.clusterAffixSenses({ form: "un" });

    await expect(storedOf("un", "prefix")).resolves.toHaveLength(2);
  });

  it("resolves un- into its negative and reversive senses and assigns each word to one", async () => {
    expect.hasAssertions();

    const { affixes } = await service.clusterAffixSenses({ form: "un" });

    expect(affixes).toStrictEqual([
      {
        assignedWords: UN_WORDS,
        clusters: 2,
        droppedForAssignment: 0,
        droppedForWords: 1,
        embeddingModel: MODEL,
        form: "un",
        kind: "prefix",
        morphemeId: expect.any(String) as string,
        outlierSenses: 3,
        sensesClustered: 22,
        skipped: false,
        skipReason: null,
        unassignedWords: 0,
        unchangedClusters: 0,
      },
    ]);

    const stored = await storedOf("un", "prefix");

    // The reversive sense has five words and the negative one four.
    expect(
      stored.map(({ lemmas, position }) => [position, lemmas]),
    ).toStrictEqual([
      [0, ["unclear", "undo", "unfold", "unwrap"]],
      [1, ["unfair", "unhappy", "unkind"]],
    ]);
    expect(stored.map(({ definition }) => definition)).toStrictEqual([
      null,
      null,
    ]);
  });

  it("keeps clusters of different affixes apart and honours the smallest cluster", async () => {
    expect.hasAssertions();

    const thin = await service.clusterAffixSenses({ form: "er" });

    expect(thin.affixes[0]).toMatchObject({
      assignedWords: 0,
      clusters: 0,
      outlierSenses: 3,
      unassignedWords: 2,
    });
    await expect(storedOf("er", "suffix")).resolves.toStrictEqual([]);

    const { affixes } = await service.clusterAffixSenses({
      form: "er",
      minimumWords: 1,
    });
    const stored = await storedOf("er", "suffix");

    expect(affixes[0]).toMatchObject({ assignedWords: 2, clusters: 2 });
    expect(stored.map(({ lemmas }) => lemmas)).toStrictEqual([
      ["newer"],
      ["singer"],
    ]);
    await expect(storedOf("un", "prefix")).resolves.toStrictEqual([]);
  });

  it("joins directions at exactly the threshold and parts them just above it", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un", threshold: 0 });

    // Orthogonal directions have cosine exactly zero, which joins at zero.
    await expect(storedOf("un", "prefix")).resolves.toHaveLength(1);

    await service.clusterAffixSenses({ form: "un", threshold: 0.0001 });

    await expect(storedOf("un", "prefix")).resolves.toHaveLength(2);
  });

  it("is idempotent and keeps the induced definitions of identical clusters", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un" });

    const first = await storedOf("un", "prefix");

    await storeDefinition(first[0]?.id ?? "", "reverses the action");
    await storeDefinition(first[1]?.id ?? "", "not");

    const { affixes } = await service.clusterAffixSenses({ form: "un" });
    const second = await storedOf("un", "prefix");

    expect(affixes[0]).toMatchObject({ clusters: 2, unchangedClusters: 2 });
    expect(second).toStrictEqual(
      first.map((sense, index) => ({
        ...sense,
        definition: index === 0 ? "reverses the action" : "not",
        inducedModel: "test/model",
      })),
    );
  });

  it("clusters again after the data changes: positions follow the sizes, only unchanged clusters keep their definition", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ embeddingModel: MODEL, form: "un" });

    const before = await storedOf("un", "prefix");

    await storeDefinition(before[0]?.id ?? "", "reverses the action");
    await storeDefinition(before[1]?.id ?? "", "not");
    // Two reversive words lose their embeddings by the model.
    await place((lemma) =>
      lemma === "unclear" || lemma === "unfold" ? "other/model" : MODEL,
    );

    const { affixes } = await service.clusterAffixSenses({
      embeddingModel: MODEL,
      form: "un",
    });
    const after = await storedOf("un", "prefix");

    expect(affixes[0]).toMatchObject({
      assignedWords: 5,
      clusters: 2,
      unassignedWords: 2,
      unchangedClusters: 1,
    });
    // Reversive now has three words and negative four, so the order flips.
    expect(
      after.map(({ lemmas, position }) => [position, lemmas]),
    ).toStrictEqual([
      [0, ["unfair", "unhappy", "unkind"]],
      [1, ["undo", "unwrap"]],
    ]);
    expect(after[0]).toMatchObject({
      definition: "not",
      id: before[1]?.id,
      inducedModel: "test/model",
    });
    expect(after[1]).toMatchObject({ definition: null, inducedModel: null });
    expect(after[1]?.id).not.toBe(before[0]?.id);

    await place();
    await service.clusterAffixSenses({ embeddingModel: MODEL, form: "un" });

    const restored = await storedOf("un", "prefix");

    expect(restored.map(({ lemmas }) => lemmas.length)).toStrictEqual([4, 3]);
    expect(restored[1]).toMatchObject({ definition: "not", id: before[1]?.id });
    expect(restored[0]).toMatchObject({ definition: null });
  });

  it("deletes the stale higher positions when fewer clusters remain", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un" });

    const before = await storedOf("un", "prefix");
    const { affixes } = await service.clusterAffixSenses({
      form: "un",
      minimumWords: 5,
    });
    const after = await storedOf("un", "prefix");

    // The negative cluster is dropped, so its words, outliers now, join the one
    // kept cluster: its occurrences changed and it is a new row.
    expect(affixes[0]).toMatchObject({
      assignedWords: UN_WORDS,
      clusters: 1,
      unassignedWords: 0,
      unchangedClusters: 0,
    });
    expect(after).toHaveLength(1);
    expect(after[0]).toMatchObject({ position: 0 });
    expect(after[0]?.lemmas).toStrictEqual([
      "unclear",
      "undo",
      "unfair",
      "unfold",
      "unhappy",
      "unkind",
      "unwrap",
    ]);
    expect(after[0]?.id).not.toBe(before[0]?.id);
  });

  it("skips an affix whose senses come from several models and touches nothing", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un" });

    const before = await storedOf("un", "prefix");

    await place((lemma) => (lemma === "unhappy" ? "other/model" : MODEL));

    const { affixes } = await service.clusterAffixSenses({ form: "un" });

    expect(affixes[0]).toMatchObject({
      clusters: 0,
      embeddingModel: null,
      skipped: true,
      skipReason: "mixed-embeddings",
    });
    await expect(storedOf("un", "prefix")).resolves.toStrictEqual(before);
  });

  it("compares only the named model, whatever else embedded the senses", async () => {
    expect.hasAssertions();

    await place((lemma) => (lemma === "unhappy" ? "other/model" : MODEL));

    const { affixes } = await service.clusterAffixSenses({
      embeddingModel: MODEL,
      form: "un",
    });

    expect(affixes[0]).toMatchObject({
      assignedWords: 6,
      embeddingModel: MODEL,
      unassignedWords: 1,
    });

    const named = await service.clusterAffixSenses({
      embeddingModel: "other/model",
      form: "un",
    });

    expect(named.affixes[0]).toMatchObject({
      clusters: 0,
      embeddingModel: "other/model",
      outlierSenses: 4,
      unassignedWords: UN_WORDS,
    });
  });

  it("swaps the positions of two kept senses and keeps both definitions", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un" });

    const before = await storedOf("un", "prefix");

    await storeDefinition(before[0]?.id ?? "", "reverses the action");
    await storeDefinition(before[1]?.id ?? "", "not");
    // One sense each of undo and unfold moves to the negative direction: the
    // negative sense gains words, but no occurrence changes its sense.
    await place(
      () => MODEL,
      (lemma, position) =>
        (lemma === "undo" && position === 3) ||
        (lemma === "unfold" && position === 1)
          ? "negative"
          : directionOf(lemma, position),
    );

    const { affixes } = await service.clusterAffixSenses({ form: "un" });
    const after = await storedOf("un", "prefix");

    expect(affixes[0]).toMatchObject({ clusters: 2, unchangedClusters: 2 });
    expect(
      after.map(({ definition, id, position }) => [id, definition, position]),
    ).toStrictEqual([
      [before[1]?.id, "not", 0],
      [before[0]?.id, "reverses the action", 1],
    ]);
  });

  it("clusters every discovered affix, the one with most words first, up to the limit", async () => {
    expect.hasAssertions();

    const all = await service.clusterAffixSenses({ minimumWords: 1 });
    const ordered = await database.dataSource.query<{ id: string }[]>(
      `select id from morphemes where kind in ('prefix', 'suffix') order by word_count desc, id`,
    );

    expect(all.affixes.map(({ morphemeId }) => morphemeId)).toStrictEqual(
      ordered.map(({ id }) => id),
    );
    expect(all.affixes[0]).toMatchObject({ form: "un", kind: "prefix" });

    const one = await service.clusterAffixSenses({ limit: 1 });

    expect(one.affixes.map(({ form }) => form)).toStrictEqual(["un"]);

    const none = await service.clusterAffixSenses({ form: "ness" });

    expect(none.affixes).toStrictEqual([]);
  });

  it("clusters a stable sample of at most the maximum senses of a larger affix", async () => {
    expect.hasAssertions();

    const maximumSenses = 10;
    const input = { form: "un", maximumSenses, minimumWords: 1 };
    const { affixes } = await service.clusterAffixSenses(input);
    const chosenFirst = await assignmentsOfUn();
    const expected = await database.dataSource.query<{ id: string }[]>(
      `select s.id from senses s
        where s.embedding is not null
          and s.word_id in (select l.word_id from word_morphemes l
                              join morphemes a on a.id = l.morpheme_id
                             where a.form = 'un' and a.kind = 'prefix')
        order by md5(s.id::text), s.id limit $1`,
      [maximumSenses],
    );
    const members = await database.dataSource.query<{ id: string }[]>(
      `select distinct word_sense_id as id from morpheme_sense_members`,
    );

    expect(affixes[0]?.sensesClustered).toBeGreaterThan(0);
    expect(
      (affixes[0]?.sensesClustered ?? 0) + (affixes[0]?.outlierSenses ?? 0),
    ).toBe(maximumSenses);
    expect(
      members.every(({ id }) => expected.some((sample) => sample.id === id)),
    ).toBe(true);

    await service.clusterAffixSenses(input);

    await expect(assignmentsOfUn()).resolves.toStrictEqual(chosenFirst);
  });

  it("leaves the stored senses alone when no sense of the affix is embedded", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un" });

    const before = await storedOf("un", "prefix");

    await place(() => null);

    const { affixes } = await service.clusterAffixSenses({ form: "un" });

    expect(affixes[0]).toMatchObject({
      embeddingModel: null,
      skipped: true,
      skipReason: "no-embedded-senses",
    });
    await expect(storedOf("un", "prefix")).resolves.toStrictEqual(before);
  });

  it("records the sense of each word that placed it, one of the word's own in its cluster", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un" });

    const rows = await assignmentsOfUn();

    expect(rows).toHaveLength(UN_WORDS);

    for (const { chosenLemma, lemma } of rows) {
      expect(chosenLemma).toBe(lemma);
    }

    const byLemma = new Map(rows.map((row) => [row.lemma, row]));

    // Each word's chosen sense lies in the direction of the sense it joined.
    expect(byLemma.get("unkind")?.sensePosition).toBe(1);
    expect(byLemma.get("unkind")?.chosenPosition).toBeLessThan(2);
    // Two senses each way tie to the earlier ones: the reversive sense.
    expect(byLemma.get("unwrap")?.sensePosition).toBe(0);
    expect(byLemma.get("unwrap")?.chosenPosition).toBeLessThan(2);
    expect(byLemma.get("unfold")?.chosenPosition).toBeLessThan(2);
  });

  it("stores each induced sense's centroid: the normalized mean of its members' word senses, with their model", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un" });

    const rows = await database.dataSource.query<
      { agreement: number; model: string; norm: number }[]
    >(
      `select 1 - (m.embedding <=> c.centroid) as agreement,
              l2_norm(m.embedding) as norm, m.embedding_model as model
         from morpheme_senses m
         join morphemes a on a.id = m.morpheme_id and a.form = 'un'
         cross join lateral (
           select l2_normalize(avg(s.embedding)) as centroid
             from morpheme_sense_members x join senses s on s.id = x.word_sense_id
            where x.sense_id = m.id) c
        order by m.position`,
    );

    expect(rows).toHaveLength(2);

    for (const { agreement, model, norm } of rows) {
      expect(agreement).toBeGreaterThan(0.999);
      expect(norm).toBeCloseTo(1, 2);
      expect(model).toBe(MODEL);
    }
  });

  it("assigns a word whose senses are all outliers to the nearest cluster", async () => {
    expect.hasAssertions();

    // Alone in its direction, with cosine 0.45 to the negative senses.
    await placeWord(
      "unhappy",
      vectorOf("negative", 0).map((value, index) =>
        index === AXES.comparative ? 1 : value * 0.5,
      ),
    );

    const { affixes } = await service.clusterAffixSenses({ form: "un" });
    const rows = await assignmentsOfUn();
    const unhappy = rows.find(({ lemma }) => lemma === "unhappy");

    expect(affixes[0]).toMatchObject({
      assignedWords: UN_WORDS,
      unassignedWords: 0,
    });
    expect(rows).toHaveLength(UN_WORDS);
    expect(unhappy?.sensePosition).toBe(1);
    expect(unhappy?.chosenLemma).toBe("unhappy");
  });

  it("leaves a word with no embedded sense unassigned, naming no sense for it", async () => {
    expect.hasAssertions();

    await place((lemma) => (lemma === "undo" ? null : MODEL));

    const { affixes } = await service.clusterAffixSenses({ form: "un" });
    const rows = await assignmentsOfUn();

    expect(affixes[0]).toMatchObject({
      assignedWords: UN_WORDS - 1,
      unassignedWords: 1,
    });
    expect(rows.map(({ lemma }) => lemma)).not.toContain("undo");
    expect(rows).toHaveLength(UN_WORDS - 1);
  });

  it("restores a missing chosen sense on a rerun without changing the senses", async () => {
    expect.hasAssertions();

    await service.clusterAffixSenses({ form: "un" });

    const before = await assignmentsOfUn();

    await database.dataSource.query(
      "update morpheme_sense_members set word_sense_id = null",
    );

    const { affixes } = await service.clusterAffixSenses({ form: "un" });

    expect(affixes[0]).toMatchObject({ unchangedClusters: 2 });
    await expect(assignmentsOfUn()).resolves.toStrictEqual(before);
  });

  it("refuses input it does not understand", async () => {
    expect.hasAssertions();

    await expect(
      service.clusterAffixSenses({ threshold: 2 }),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      service.clusterAffixSenses({ kind: "root" as never }),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      service.clusterAffixSenses({ maximumSenses: 0 }),
    ).rejects.toBeInstanceOf(ZodError);
  });
});
