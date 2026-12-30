import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { createMock } from "@golevelup/ts-vitest";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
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
import { MorphemizeModule } from "../../../core/modules/morphemize/morphemize.module";
import { MorphemizeService } from "../../../core/modules/morphemize/morphemize.service";
import { EmbeddingWidthError } from "../../../embed-senses/embed-senses.constants";
import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";
import { ClusterAffixSensesModule } from "../../../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../../../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service";
import { NO_USAGE } from "../../../model/model.constants";
import { ModelService } from "../../../model/model.service";
import { DeterministicModelService } from "../../../model/modules/deterministic-model/deterministic-model.service";
import { SimilarSensesService } from "../../similar-senses.service";

import { MatchMorphemesService } from "./match-morphemes.service";

import type { InferenceService } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The fixture directory, whose entries are unmodified extracts of English Wiktionary. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures",
);

/** The model every placed embedding claims, the deterministic model's own. */
const BASE_MODEL = "deterministic/text-hash";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** What the description asks for. */
const DESCRIPTION = "one who performs an action";

/** The angle in radians between the description and a placed sense. */
const ANGLES = {
  derived: 0.01,
  erEntry: 0.6,
  fair: 0.2,
  kind: 0.1,
  kindOther: 0.5,
  new: 0.4,
  singe: 0.55,
  singer: 0.45,
  unEntry: 0.15,
  unEntryOther: 0.3,
  unrelated: 1.3,
  wrap: 0.3,
} as const;

/** The shape of an id. */
const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/u;

/** The members `un-` and `-er` have once the fixture words are clustered. */
const UN_MEMBERS = 7;

/** The members of `-er`: `newer` and `singer`. */
const ER_MEMBERS = 2;

/** A synthetic `-er` entry: the genuine fixtures hold none. */
const SYNTHETIC_ER_ENTRY = JSON.stringify({
  lang_code: "en",
  pos: "suffix",
  senses: [{ glosses: ["Forms nouns meaning one who does the verb."] }],
  word: "-er",
});

/** A vector along one axis, varied a little, to place a fixture sense for clustering. */
function axis(dimension: number, variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[dimension] = 1;
  vector[dimension + 10] = 0.05 * variation;

  return vector;
}

/** A unit vector at `angle` radians from `base`, toward `other`. */
function rotate(base: number[], other: number[], angle: number): number[] {
  const along = other.reduce(
    (sum, value, index) => sum + value * (base[index] ?? 0),
    0,
  );
  const rest = other.map((value, index) => value - along * (base[index] ?? 0));
  const length = Math.hypot(...rest);

  return base.map(
    (value, index) =>
      Math.cos(angle) * value + Math.sin(angle) * ((rest[index] ?? 0) / length),
  );
}

describe(MatchMorphemesService, () => {
  let vectorsService: VectorsService;

  let database: DatabaseTestingModule;
  let model: DeterministicModelService;
  let service: MatchMorphemesService;
  let described: number[];
  let aside: number[];
  let words: string[];

  /** The lines of a fixture, whole. */
  async function lines(name: string): Promise<string[]> {
    const text = await readFile(path.join(FIXTURES, name), "utf8");

    return text.split("\n").filter(Boolean);
  }

  /** A stream of lines. */
  function stream(rows: string[]): Readable {
    return Readable.from(rows.map((row) => `${row}\n`));
  }

  /** The id of a sense by headword, part of speech and place among the word's senses, first etymology. */
  async function senseOf(
    lemma: string,
    partOfSpeech: string,
    position: number,
  ): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      `select s.id from senses s join words w on w.id = s.word_id
        where w.lemma = $1 and w.part_of_speech = $2 and s.position = $3
        order by w.etymology_number limit 1`,
      [lemma, partOfSpeech, position],
    );

    return row?.id ?? "";
  }

  /** Gives a sense the unit vector `angle` radians from the description's. */
  async function place(
    id: string,
    angle: number,
    embeddingModel = BASE_MODEL,
  ): Promise<void> {
    await database.dataSource.query(
      `update senses set embedding = $2::halfvec(${WIDTH}), embedding_model = $3,
              embedding_dimensions = ${WIDTH}, embedding_version = 'test' where id = $1`,
      [
        id,
        vectorsService.vectorLiteral(rotate(described, aside, angle)),
        embeddingModel,
      ],
    );
  }

  beforeAll(async () => {
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));

    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        MorphemizeModule,
        ClusterAffixSensesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    model = new DeterministicModelService();
    service = new MatchMorphemesService(
      database.dataSource,
      model,
      new SimilarSensesService(
        database.dataSource,
        model,
        new VectorsService(),
      ),
      new VectorsService(),
    );

    const { output } = await model.embed([DESCRIPTION, "something else"]);

    [described = [], aside = []] = output.vectors;
    words = await lines("wiktionary/affix-sense-lexicon.jsonl");
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    vi.restoreAllMocks();
    await database.dataSource.query(
      "truncate table morphemes, senses, pronunciations, words cascade",
    );
    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(
          stream([
            ...words,
            ...(await lines("wiktionary/affix-entry-lexicon.jsonl")),
            ...(await lines("wiktionary/composition-lexicon.jsonl")),
            SYNTHETIC_ER_ENTRY,
          ]),
          "jsonl",
        ),
      );
    await database.module
      .get(MorphemizeService)
      .morphemizeFile(await writeStreamFile(stream(words), "jsonl"));
    await splitWordsByAffix(database.dataSource, [
      ["un", "prefix"],
      ["er", "suffix"],
    ]);
    // Clustering reads embeddings: one direction per affix gives each one induced sense.
    await database.dataSource.query(
      `update senses set embedding = v.vector::halfvec(${WIDTH}),
              embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
         from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
      await database.dataSource
        .query<{ id: string; lemma: string; position: number }[]>(
          `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id`,
        )
        .then((rows) => [
          rows.map(({ id }) => id),
          rows.map(({ lemma, position }) =>
            vectorsService.vectorLiteral(
              axis(["newer", "singer"].includes(lemma) ? 3 : 0, position),
            ),
          ),
          BASE_MODEL,
        ]),
    );
    await clusterAffixSenses(database.module.get(ClusterAffixSensesService), {
      embeddingModel: BASE_MODEL,
    });
    await database.dataSource.query(
      `update senses set embedding = null, embedding_model = null,
              embedding_dimensions = null, embedding_version = null`,
    );
    await database.dataSource.query(
      "update morpheme_senses set embedding = null, embedding_model = null",
    );
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  /** The ids of every sense of an affix's dictionary entries, in entry then sense order. */
  async function affixSenses(lemma: string): Promise<string[]> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      `select s.id from senses s join words w on w.id = s.word_id
        where w.lemma = $1 order by w.etymology_number, s.position`,
      [lemma],
    );

    return rows.map(({ id }) => id);
  }

  /** The gloss of a sense. */
  async function glossOf(id: string): Promise<string> {
    const [row] = await database.dataSource.query<{ gloss: string }[]>(
      "select gloss from senses where id = $1",
      [id],
    );

    return row?.gloss ?? "";
  }

  /** Places the senses a description is matched against, at the known angles. */
  async function placeAll(): Promise<{ kind: string; singe: string }> {
    const kind = await senseOf("kind", "adj", 1);
    const singe = await senseOf("singe", "verb", 0);
    const un = await affixSenses("un-");
    const reversiveUn = un[3] ?? "";

    await place(kind, ANGLES.kind);
    await place(await senseOf("kind", "adj", 0), ANGLES.kindOther);
    await place(await senseOf("fair", "adj", 0), ANGLES.fair);
    await place(await senseOf("wrap", "verb", 0), ANGLES.wrap);
    await place(await senseOf("new", "adj", 0), ANGLES.new);
    await place(singe, ANGLES.singe);
    // Nearer than every root, but a derived word and affix entries are not roots.
    await place(await senseOf("undo", "verb", 0), ANGLES.derived);
    await place(await senseOf("unkind", "adj", 0), ANGLES.derived);
    // Wiktionary's affix entries are no part of the match, so these decide nothing.
    await place(un[0] ?? "", ANGLES.unEntryOther);
    await place(reversiveUn, ANGLES.unEntry);
    await place(un.at(-1) ?? "", ANGLES.unrelated);
    const [erEntry] = await affixSenses("-er");

    await place(erEntry ?? "", ANGLES.erEntry);
    // The words that bear an affix place its induced sense.
    await placeCentroids("un", ANGLES.derived);
    await placeCentroids("er", ANGLES.singer);

    return { kind, singe };
  }

  /** Gives each induced sense of an affix a centroid `angle` radians from the description. */
  async function placeCentroids(form: string, angle: number): Promise<void> {
    await database.dataSource.query(
      `update morpheme_senses m set embedding = $2::halfvec(${WIDTH}), embedding_model = $3
         from morphemes a where a.id = m.morpheme_id and a.form = $1`,
      [
        form,
        vectorsService.vectorLiteral(rotate(described, aside, angle)),
        BASE_MODEL,
      ],
    );
  }

  /** The id of the induced sense of an affix that the word's first sense placed. */
  async function inducedSenseOf(
    form: string,
    lemma: string,
    partOfSpeech: string,
  ): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      `select x.sense_id as id
         from morpheme_sense_members x
         join morpheme_senses ms on ms.id = x.sense_id
         join morphemes a on a.id = ms.morpheme_id
         join senses s on s.id = x.word_sense_id
         join words w on w.id = s.word_id
        where a.form = $1 and w.lemma = $2 and w.part_of_speech = $3
        order by s.position limit 1`,
      [form, lemma, partOfSpeech],
    );

    return row?.id ?? "";
  }

  /** Discovers `zzy`, an affix nothing declares, with one induced sense whose members no word sense places near. */
  async function discoverUnattested(): Promise<string> {
    const [affix] = await database.dataSource.query<{ id: string }[]>(
      `insert into morphemes (form, kind, word_count) values ('zzy', 'suffix', 2) returning id`,
    );
    const [sense] = await database.dataSource.query<{ id: string }[]>(
      `insert into morpheme_senses (morpheme_id, position, definition, selected_parts_of_speech)
       values ($1, 0, 'in the manner of', '{}') returning id`,
      [affix?.id],
    );

    await database.dataSource.query(
      `with linked as (
         insert into word_morphemes (word_id, split, position, morpheme_id)
         select w.id, 9, 0, $1 from words w
          where w.part_of_speech not in ('prefix', 'suffix')
            and not exists (select 1 from senses e where e.word_id = w.id and e.embedding is not null)
          order by w.lemma limit 2
         returning id, word_id)
       insert into morpheme_sense_members (word_morpheme_id, sense_id, word_sense_id)
       select l.id, $2, (select s.id from senses s where s.word_id = l.word_id and s.position = 0)
         from linked l`,
      [affix?.id, sense?.id],
    );
    await placeCentroids("zzy", 0.005);

    return sense?.id ?? "";
  }

  it("ranks root morphemes by their best sense's cosine, one sense per root, affix entries and derived words left out", async () => {
    expect.hasAssertions();

    const { kind } = await placeAll();
    const { roots } = await service.matchMorphemes({
      description: DESCRIPTION,
      rootCount: 5,
    });

    expect(roots.map(({ form }) => form)).toStrictEqual([
      "kind",
      "fair",
      "wrap",
      "new",
      "singe",
    ]);
    expect(roots[0]).toMatchObject({
      gloss: await glossOf(kind),
      lemma: "kind",
      partOfSpeech: "adj",
      senseId: kind,
    });
    expect(roots[0]?.wordId).toMatch(UUID);
    expect(roots[0]?.morphemeId).toMatch(UUID);

    for (const [index, angle] of [
      ANGLES.kind,
      ANGLES.fair,
      ANGLES.wrap,
      ANGLES.new,
      ANGLES.singe,
    ].entries()) {
      expect(roots[index]?.similarity).toBeCloseTo(Math.cos(angle), 2);
    }
  });

  it("ranks affixes by the sense of the word nearest the description, one induced sense each, with the occurrences that give its productivity", async () => {
    expect.hasAssertions();

    await placeAll();

    const { affixes } = await service.matchMorphemes({
      description: DESCRIPTION,
    });

    expect(affixes).toHaveLength(2);
    expect(affixes[0]).toMatchObject({
      form: "un",
      gloss: expect.stringMatching(/\S/u),
      kind: "prefix",
      memberCount: UN_MEMBERS,
      senseId: await inducedSenseOf("un", "unkind", "adj"),
    });
    expect(affixes[0]?.morphemeId).toMatch(UUID);
    expect(affixes[0]?.similarity).toBeCloseTo(Math.cos(ANGLES.derived), 2);
    expect(affixes[1]).toMatchObject({
      form: "er",
      kind: "suffix",
      memberCount: ER_MEMBERS,
      senseId: await inducedSenseOf("er", "singer", "noun"),
    });
    expect(affixes[1]?.similarity).toBeCloseTo(Math.cos(ANGLES.singer), 2);
  });

  it("matches an affix no etymology or entry declares, by its induced sense alone", async () => {
    expect.hasAssertions();

    await placeAll();

    const senseId = await discoverUnattested();

    const { affixes } = await service.matchMorphemes({
      affixCount: 1,
      description: DESCRIPTION,
    });

    expect(affixes).toMatchObject([
      {
        form: "zzy",
        gloss: "in the manner of",
        kind: "suffix",
        memberCount: 2,
        senseId,
      },
    ]);
    await expect(
      database.dataSource.query(
        "select in_wiktionary as attested from morphemes where form = 'zzy'",
      ),
    ).resolves.toStrictEqual([{ attested: false }]);
  });

  it("matches an attested affix that has only a dictionary entry, through the entry's sense", async () => {
    expect.hasAssertions();

    await placeAll();
    await database.dataSource.query(
      `insert into morphemes (form, kind, in_wiktionary) values ('ish', 'suffix', true)`,
    );
    await database.dataSource.query(
      `insert into words (lemma, part_of_speech) values ('-ish', 'suffix')`,
    );

    const [sense] = await database.dataSource.query<{ id: string }[]>(
      `insert into senses (word_id, position, gloss)
       select id, 0, 'Somewhat like.' from words where lemma = '-ish' returning id`,
    );

    await place(sense?.id ?? "", 0.002);

    const { affixes } = await service.matchMorphemes({
      affixCount: 1,
      description: DESCRIPTION,
    });

    expect(affixes).toMatchObject([
      {
        form: "ish",
        gloss: "Somewhat like.",
        kind: "suffix",
        memberCount: 0,
        senseId: sense?.id,
      },
    ]);
  });

  it("lists an affix once when its induced sense and its entry both match", async () => {
    expect.hasAssertions();

    await placeAll();

    const { affixes } = await service.matchMorphemes({
      description: DESCRIPTION,
    });

    expect(affixes.map(({ form }) => form).toSorted()).toStrictEqual([
      "er",
      "un",
    ]);
  });

  it("reads no morpheme row for an affix", async () => {
    expect.hasAssertions();

    await placeAll();
    await database.dataSource.query(
      "insert into morphemes (form, kind) values ('qq', 'suffix')",
    );

    const { affixes } = await service.matchMorphemes({
      description: DESCRIPTION,
    });

    expect(affixes.map(({ form }) => form)).toStrictEqual(["un", "er"]);
  });

  it("caps each list at its own count", async () => {
    expect.hasAssertions();

    await placeAll();

    const matches = await service.matchMorphemes({
      affixCount: 1,
      description: DESCRIPTION,
      rootCount: 2,
    });

    expect(matches.roots.map(({ form }) => form)).toStrictEqual([
      "kind",
      "fair",
    ]);
    expect(matches.affixes.map(({ form }) => form)).toStrictEqual(["un"]);
    expect(matches.reason).toBeNull();
  });

  it("keeps to the roots of one part of speech inside the index scan", async () => {
    expect.hasAssertions();

    await placeAll();

    const { roots } = await service.matchMorphemes({
      description: DESCRIPTION,
      partOfSpeech: "verb",
    });

    expect(roots.map(({ form }) => form)).toStrictEqual(["wrap", "singe"]);
  });

  it("embeds the trimmed description once and calls no other model method", async () => {
    expect.hasAssertions();

    await placeAll();

    const embed = vi.spyOn(model, "embed");
    const generate = vi.spyOn(model, "generate");
    const structured = vi.spyOn(model, "generateStructured");

    await service.matchMorphemes({ description: `  ${DESCRIPTION}\n` });

    expect(embed).toHaveBeenCalledExactlyOnceWith([DESCRIPTION], {
      dimensions: WIDTH,
    });
    expect(generate).not.toHaveBeenCalled();
    expect(structured).not.toHaveBeenCalled();
  });

  it("returns the same matches in the same order every time", async () => {
    expect.hasAssertions();

    await placeAll();

    const first = await service.matchMorphemes({ description: DESCRIPTION });
    const second = await service.matchMorphemes({ description: DESCRIPTION });

    expect(second).toStrictEqual(first);
  });

  it("says no sense is embedded when the model has embedded none", async () => {
    expect.hasAssertions();

    await expect(
      service.matchMorphemes({ description: DESCRIPTION }),
    ).resolves.toStrictEqual({
      affixes: [],
      reason: "no-embeddings",
      roots: [],
    });

    // Embedded by a retired model, so no sense is embedded by the configured one.
    await place(await senseOf("kind", "adj", 0), ANGLES.kind, "retired/model");

    await expect(
      service.matchMorphemes({ description: DESCRIPTION }),
    ).resolves.toMatchObject({ reason: "no-embeddings" });
  });

  it("says nothing matched when the nearest senses are no morphemes", async () => {
    expect.hasAssertions();

    await place(await senseOf("undo", "verb", 0), ANGLES.derived);

    await expect(
      service.matchMorphemes({ description: DESCRIPTION }),
    ).resolves.toStrictEqual({ affixes: [], reason: "no-matches", roots: [] });

    await placeAll();

    await expect(
      service.matchMorphemes({ description: DESCRIPTION, language: "fr" }),
    ).resolves.toStrictEqual({ affixes: [], reason: "no-matches", roots: [] });
  });

  it.each([
    {},
    { description: "" },
    { description: "   " },
    { description: "x".repeat(501) },
    { description: DESCRIPTION, rootCount: 0 },
    { description: DESCRIPTION, rootCount: 51 },
    { affixCount: 0, description: DESCRIPTION },
    { affixCount: 1.5, description: DESCRIPTION },
    { description: DESCRIPTION, partOfSpeech: "" },
    { description: DESCRIPTION, unknown: true },
  ])("refuses the input %j before embedding", async (input) => {
    expect.hasAssertions();

    const embed = vi.spyOn(model, "embed");

    await expect(
      service.matchMorphemes(input as { description: string }),
    ).rejects.toBeInstanceOf(ZodError);
    expect(embed).not.toHaveBeenCalled();
  });

  it("accepts a description of exactly the longest length", async () => {
    expect.hasAssertions();

    await expect(
      service.matchMorphemes({ description: "x".repeat(500) }),
    ).resolves.toMatchObject({ reason: "no-embeddings" });
  });

  it("throws a ZodError naming the variable when no embedding model is configured", async () => {
    expect.hasAssertions();

    const unconfigured = new ModelService(createMock<InferenceService>(), {
      get: () => undefined,
    });
    const unready = new MatchMorphemesService(
      database.dataSource,
      unconfigured,
      new SimilarSensesService(
        database.dataSource,
        unconfigured,
        new VectorsService(),
      ),
      new VectorsService(),
    );

    await expect(
      unready.matchMorphemes({ description: DESCRIPTION }),
    ).rejects.toThrow(/OPENROUTER_EMBEDDING_MODEL/u);
  });

  it.each([[[]], [[[1, 0]]]])(
    "refuses an embedding of the wrong width or none: %j",
    async (vectors) => {
      expect.hasAssertions();

      vi.spyOn(model, "embed").mockResolvedValueOnce({
        output: { model: BASE_MODEL, vectors },
        usage: NO_USAGE,
      });

      await expect(
        service.matchMorphemes({ description: DESCRIPTION }),
      ).rejects.toBeInstanceOf(EmbeddingWidthError);
    },
  );
});
