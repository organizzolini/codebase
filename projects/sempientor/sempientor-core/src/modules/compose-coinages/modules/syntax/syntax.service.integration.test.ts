import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  CheckpointerModule,
  CheckpointerService,
  DailyQuotaExhaustedError,
  GraphRunsModule,
  GraphRunsService,
} from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  DataSource,
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { clusterAffixSenses } from "../../../../../testing/affixes";
import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../testing/line-files";
import { addSingWord } from "../../../../../testing/review-survey";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../core/modules/ingestion/ingestion.service";
import { MorphemizeModule } from "../../../core/modules/morphemize/morphemize.module";
import { MorphemizeService } from "../../../core/modules/morphemize/morphemize.service";
import { DiscoverAffixesModule } from "../../../discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../../../discover-affixes/discover-affixes.service";
import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";
import { ClusterAffixSensesModule } from "../../../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../../../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service";
import { NO_USAGE } from "../../../model/model.constants";
import { DeterministicModelService } from "../../../model/modules/deterministic-model/deterministic-model.service";
import { ModelFailuresService } from "../../../model/modules/model-failures/model-failures.service";
import { ModelRepliesService } from "../../../model/modules/model-replies/model-replies.service";
import { MatchMorphemesService } from "../../../similar-senses/modules/match-morphemes/match-morphemes.service";
import { SimilarSensesService } from "../../../similar-senses/similar-senses.service";
import { LearnPhonotacticsService } from "../../../survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service";
import { TranscriptionsService } from "../../../survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service";
import { ScoreWordlikenessService } from "../../../survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service";
import { ComposeReadingsService } from "../compose-readings/compose-readings.service";
import { DescribePartsService } from "../define-coinages/modules/describe-parts/describe-parts.service";
import { EscapeMarkdownService } from "../render-dictionary/modules/escape-markdown/escape-markdown.service";

import { ComposeCandidatesFromMatchesService } from "./modules/compose-candidates-from-matches/compose-candidates-from-matches.service";
import { ScreenCandidatesService } from "./modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service";
import { RankCandidatesService } from "./modules/rank-candidates/rank-candidates.service";
import { RenderSyntaxService } from "./modules/select-shown/modules/render-syntax/render-syntax.service";
import { SelectShownService } from "./modules/select-shown/select-shown.service";
import {
  SYNTAX_NOTES,
  SYNTAX_RESULT_KEYS,
  SyntaxConfigurationError,
  SyntaxInputError,
} from "./syntax.constants";
import { SyntaxService } from "./syntax.service";

import type { ModelResult } from "../../../model/model.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { z } from "zod";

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

/** The known query: what the fixture's senses are placed around. */
const DESCRIPTION = "lacking in gentleness";

/** The angle in radians between the query and each placed sense. */
const ANGLES = {
  derived: 0.01,
  erEntry: 0.6,
  fair: 0.2,
  kind: 0.1,
  kindOther: 0.5,
  new: 0.4,
  singe: 0.55,
  unEntry: 0.15,
  unEntryOther: 0.3,
  unrelated: 1.3,
  wrap: 0.3,
} as const;

/** The forms the genuine fixture words spell, which are existing words. */
const EXISTING = new Set(["newer", "singer", "unfair", "unkind", "unwrap"]);

/** A synthetic `-er` entry: no fixture has one, nor a pronunciation. */
const SYNTHETIC_ER_ENTRY = JSON.stringify({
  lang_code: "en",
  pos: "suffix",
  senses: [{ glosses: ["Forms nouns meaning one who does the verb."] }],
  word: "-er",
});

/** The deterministic model with scripted replies and failures, recording the requests. */
class ScriptedModel extends DeterministicModelService {
  /** The forms of the candidates the judge finds another word carries. */
  blocked: string[] = [];

  /** The failure the commentary request raises. */
  commentFailure: Error | undefined;

  /** The failure the judge request raises. */
  judgeFailure: Error | undefined;

  /** The form the commentary reply leaves out. */
  omitted: string | undefined;

  /** The text of each generation request. */
  prompts: string[] = [];

  /** The tier of each generation request. */
  tiers: string[] = [];

  /** One commentary per numbered candidate but the omitted one. */
  private commentaries(prompt: string): unknown {
    const numbered = [
      ...prompt.matchAll(
        /<candidate n="(?<number>\d+)" form="(?<form>[^"]+)"/gu,
      ),
    ].map(({ groups }) => ({
      form: groups?.["form"] ?? "",
      number: Number(groups?.["number"]),
    }));

    return {
      commentaries: numbered
        .filter(({ form }) => form !== this.omitted)
        .map(({ form, number }) => ({
          candidate: number,
          commentary: `The senses of the parts of ${form} compose into the described meaning.`,
          rationale: `Joins the parts of ${form} for the description.`,
        })),
    };
  }

  /** Each numbered candidate carried by its first similar sense if it is the blocked one, else by none. */
  private judgments(prompt: string): unknown {
    const numbered = [
      ...prompt.matchAll(/<candidate n="(\d+)">\n([^\n]+)\n/gu),
    ];

    return {
      judgments: numbered.map(([, number, form]) => ({
        candidate: Number(number),
        carriedBy: this.blocked.includes(form ?? "") ? [1] : [],
      })),
    };
  }

  override async generateStructured<Output extends Record<string, unknown>>(
    tier: Parameters<DeterministicModelService["generateStructured"]>[0],
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    this.tiers.push(tier);
    this.prompts.push(prompt);

    const failure =
      tier === "validator" ? this.judgeFailure : this.commentFailure;

    if (failure !== undefined) throw failure;

    const reply =
      tier === "validator" ? this.judgments(prompt) : this.commentaries(prompt);

    return {
      output: schema.parse(await Promise.resolve(reply)),
      usage: NO_USAGE,
    };
  }
}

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

/** What the fixtures leave short of the matches asked for. */
const FEW_MATCHES = [
  "Only 5 roots were found near the description, fewer than the 10 asked for",
  "Only 2 affixes were found near the description, fewer than the 10 asked for",
];

describe(SyntaxService, () => {
  let vectorsService: VectorsService;
  let learnPhonotacticsService: LearnPhonotacticsService;
  let transcriptionsService: TranscriptionsService;
  let renderSyntaxService: RenderSyntaxService;

  let database: DatabaseTestingModule;
  let model: ScriptedModel;
  let service: SyntaxService;
  let described: number[];
  let aside: number[];

  /** The lines of a fixture, whole. */
  async function lines(name: string): Promise<string[]> {
    const text = await readFile(path.join(FIXTURES, name), "utf8");

    return text.split("\n").filter(Boolean);
  }

  /** A stream of lines. */
  function stream(rows: string[]): Readable {
    return Readable.from(rows.map((row) => `${row}\n`));
  }

  /** The service over a model, with the real matcher, composer and ranker over the database. */
  function serviceOver(over: DeterministicModelService): SyntaxService {
    const similar = new SimilarSensesService(
      database.dataSource,
      over,
      new VectorsService(),
    );

    return new SyntaxService(
      new ComposeCandidatesFromMatchesService(
        database.dataSource,
        over,
        new ComposeReadingsService(),
        new ScoreWordlikenessService(
          database.dataSource,
          new TranscriptionsService(),
        ),
        similar,
        new DescribePartsService(),
        new ScreenCandidatesService(new TranscriptionsService()),
        new VectorsService(),
      ),
      database.dataSource,
      database.module.get(GraphRunsService),
      new MatchMorphemesService(
        database.dataSource,
        over,
        similar,
        new VectorsService(),
      ),
      new RankCandidatesService(over, new ModelRepliesService()),
      new SelectShownService(),
      new ModelFailuresService(),
    );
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

  /** The id of the word spelled `lemma`. */
  async function wordIdOf(lemma: string): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      "select id from words where language = 'en' and lemma = $1 limit 1",
      [lemma],
    );

    return row?.id ?? "";
  }

  /** Stores the reading of `form` from the morphemes spelled `forms`, in word order, in a survey of its own. */
  async function storeReading(
    form: string,
    forms: string[],
    over: {
      breaksSpelling?: boolean;
      newSense?: boolean;
      partOfSpeechMatches?: boolean;
      score?: number;
      wordId?: string;
    },
  ): Promise<void> {
    const keys: string[] = [];

    for (const part of forms) {
      const [row] = await database.dataSource.query<
        { id: string; kind: string; sense: null | string }[]
      >(
        `select f.id, f.kind::text as kind,
                (select s.id from morpheme_senses s where s.morpheme_id = f.id
                  order by s.position limit 1) as sense
           from morphemes f where f.language = 'en' and f.form = $1`,
        [part],
      );

      keys.push(
        `${row?.id ?? ""}:${row?.kind === "root" ? "" : (row?.sense ?? "")}`,
      );
    }

    const [survey] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{}')
       on conflict on constraint surveys_kind_parameters do update set kind = excluded.kind
       returning id`,
    );

    await database.dataSource.query(
      `insert into coinages (survey_id, form, parts_key, score,
              breaks_spelling, new_sense, part_of_speech_matches, word_id)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        survey?.id,
        form,
        keys.join("|"),
        over.score ?? 0.5,
        over.breaksSpelling ?? false,
        over.newSense ?? false,
        over.partOfSpeechMatches ?? false,
        over.wordId ?? null,
      ],
    );
  }

  /** Gives a sense the unit vector `angle` radians from the query's. */
  async function place(id: string, angle: number): Promise<void> {
    await database.dataSource.query(
      `update senses set embedding = $2::halfvec(${WIDTH}), embedding_model = $3,
              embedding_dimensions = ${WIDTH}, embedding_version = 'test' where id = $1`,
      [
        id,
        vectorsService.vectorLiteral(rotate(described, aside, angle)),
        BASE_MODEL,
      ],
    );
  }

  /** Places the roots and the affix entries the query is matched against, at the known angles. */
  async function placeMorphemes(only?: "roots"): Promise<void> {
    await place(await senseOf("kind", "adj", 1), ANGLES.kind);
    await place(await senseOf("kind", "adj", 0), ANGLES.kindOther);
    await place(await senseOf("fair", "adj", 0), ANGLES.fair);
    await place(await senseOf("wrap", "verb", 0), ANGLES.wrap);
    await place(await senseOf("new", "adj", 0), ANGLES.new);
    await place(await senseOf("singe", "verb", 0), ANGLES.singe);
    // Nearer than every root, but a derived word and affix entries are not roots.
    await place(await senseOf("undo", "verb", 0), ANGLES.derived);
    await place(await senseOf("unkind", "adj", 0), ANGLES.derived);

    if (only === "roots") return;

    // The words that bear an affix place its induced sense.
    await placeCentroids("un", ANGLES.unEntry);
    await placeCentroids("er", ANGLES.erEntry);
  }

  /** Gives each induced sense of an affix a centroid `angle` radians from the query. */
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

  /** Learns phonotactic statistics from the stored pronunciations of the lemmas. */
  async function learn(lemmas: string[]): Promise<void> {
    const stored = await database.dataSource.query<{ ipa: string }[]>(
      `select p.ipa from pronunciations p join words w on w.id = p.word_id
        where w.lemma = any($1::text[]) and p.ipa like '/%/'`,
      [lemmas],
    );
    const counts = learnPhonotacticsService.emptyCounts();

    for (const { ipa } of stored) {
      learnPhonotacticsService.tally(
        counts,
        transcriptionsService.parseTranscription(ipa) ?? [],
        1,
      );
    }

    const rows = learnPhonotacticsService.toRows(counts);

    await database.dataSource.query(
      `insert into phonotactic_segments (slot, slot_index, segment, occurrences, probability)
       select * from unnest($1::syllable_slot[], $2::smallint[], $3::text[], $4::bigint[], $5::float8[])`,
      [
        rows.segments.map(({ slot }) => slot),
        rows.segments.map(({ slotIndex }) => slotIndex),
        rows.segments.map(({ segment }) => segment),
        rows.segments.map(({ occurrences }) => occurrences),
        rows.segments.map(({ probability }) => probability),
      ],
    );
    await database.dataSource.query(
      `insert into phonotactic_biphones (preceding, following, occurrences, probability)
       select * from unnest($1::text[], $2::text[], $3::bigint[], $4::float8[])`,
      [
        rows.biphones.map(({ preceding }) => preceding),
        rows.biphones.map(({ following }) => following),
        rows.biphones.map(({ occurrences }) => occurrences),
        rows.biphones.map(({ probability }) => probability),
      ],
    );
  }

  beforeAll(async () => {
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));
    ({ instance: learnPhonotacticsService } = await buildTestingModule(
      LearnPhonotacticsService,
      { mocks: [DataSource], providers: [TranscriptionsService] },
    ));
    ({ instance: transcriptionsService } = await buildTestingModule(
      TranscriptionsService,
    ));
    ({ instance: renderSyntaxService } = await buildTestingModule(
      RenderSyntaxService,
      { providers: [EscapeMarkdownService] },
    ));

    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        MorphemizeModule,
        DiscoverAffixesModule,
        ClusterAffixSensesModule,
        GraphRunsModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    model = new ScriptedModel();
    service = serviceOver(model);

    const { output } = await model.embed([DESCRIPTION, "something else"]);
    const words = await lines("wiktionary/affix-sense-lexicon.jsonl");

    [described = [], aside = []] = output.vectors;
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
    await addSingWord(database.dataSource);
    await database.module.get(DiscoverAffixesService).discoverAffixes();
    // Clustering reads embeddings: one direction per affix gives each one induced sense.
    const senses = await database.dataSource.query<
      { id: string; lemma: string; position: number }[]
    >(
      `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id`,
    );

    await database.dataSource.query(
      `update senses set embedding = v.vector::halfvec(${WIDTH}),
              embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
         from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
      [
        senses.map(({ id }) => id),
        senses.map(({ lemma, position }) =>
          vectorsService.vectorLiteral(
            axis(["newer", "singer"].includes(lemma) ? 3 : 0, position),
          ),
        ),
        BASE_MODEL,
      ],
    );
    await clusterAffixSenses(database.module.get(ClusterAffixSensesService), {
      embeddingModel: BASE_MODEL,
    });
    await learn(["un-", "new", "kind", "fair", "wrap", "singe"]);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    model = new ScriptedModel();
    service = serviceOver(model);
    await database.dataSource.query("delete from surveys");
    await database.dataSource.query(
      `update senses set embedding = null, embedding_model = null,
              embedding_dimensions = null, embedding_version = null`,
    );
    await database.dataSource.query(
      "update morpheme_senses set embedding = null, embedding_model = null",
    );
    await placeMorphemes();
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  describe("the known query", () => {
    it("composes the matched morphemes, ranks by fit and keeps each affix sense to two of the first five", async () => {
      expect.hasAssertions();

      const result = await service.syntax({
        description: DESCRIPTION,
        includeDictionary: true,
      });

      expect(result).toMatchObject({
        blocked: [],
        composed: 10,
        eligible: 10,
        meaningJudged: true,
        notes: FEW_MATCHES,
        quotaExhausted: false,
        reason: null,
        truncated: true,
      });
      // By fit alone `unwrap` is third; `un` is full after `unkind` and `unfair`, so it fills the last place.
      expect(result.candidates.map(({ form }) => form)).toStrictEqual([
        "unkind",
        "unfair",
        "kinder",
        "fairer",
        "unwrap",
      ]);
      expect(result.candidates.map(({ attested }) => attested)).toStrictEqual([
        true,
        true,
        false,
        false,
        true,
      ]);
      expect(result.candidates[2]?.parts.map(({ form }) => form)).toStrictEqual(
        ["kind", "er"],
      );
      expect(
        result.candidates.every(
          ({ commentary, rationale }) =>
            commentary !== null && rationale !== null,
        ),
      ).toBe(true);
      expect(model.tiers).toStrictEqual(["validator", "generative"]);
      expect(result.model).toBe("deterministic/replay");
    });

    it("shows only the coinages that fill a gap by default, one of each affix sense before a second", async () => {
      expect.hasAssertions();

      const result = await service.syntax({
        description: DESCRIPTION,
        limit: 3,
      });

      expect(result.candidates.map(({ form }) => form)).toStrictEqual([
        "kinder",
        "fairer",
        "unnew",
      ]);
      expect(result.candidates.some(({ form }) => EXISTING.has(form))).toBe(
        false,
      );
      expect(result).toMatchObject({
        eligible: 5,
        includeDictionary: false,
        truncated: true,
      });
      expect(result.candidates[0]).toMatchObject({
        attested: false,
        occupants: [],
        rank: 1,
      });
    });

    it("scores each result by fit, with no sound, and flags it as the reading, or as unread when none is stored", async () => {
      expect.hasAssertions();

      const { candidates } = await service.syntax({ description: DESCRIPTION });
      const [first] = candidates;

      expect(Object.keys(first?.scores ?? {})).toStrictEqual([
        "combined",
        "fit",
        "score",
      ]);
      expect(first?.scores.score).toBe(0.5);
      expect(first?.scores.combined).toBeCloseTo(
        (first?.scores.fit ?? 0) * 0.5,
        10,
      );
      expect(first).toMatchObject({
        flags: {
          blockedByMeaning: false,
          breaksSpelling: false,
          newSense: false,
          partOfSpeechMatches: null,
        },
        wordId: null,
      });
    });

    it("ranks by fit times the stored score, hides a reading that breaks spelling and shows an existing word with a new sense", async () => {
      expect.hasAssertions();

      await storeReading("kinder", ["kind", "er"], { score: 0.2 });
      await storeReading("fairer", ["fair", "er"], { breaksSpelling: true });
      await storeReading("unkind", ["un", "kind"], {
        newSense: true,
        partOfSpeechMatches: true,
        score: 0.9,
        wordId: await wordIdOf("unkind"),
      });

      const { candidates } = await service.syntax({ description: DESCRIPTION });

      // `unkind` 0.99 x 0.9 leads; the unread gaps count 0.5; `kinder` 0.95 x 0.2 is last, but `un` is full.
      expect(candidates.map(({ form }) => form)).toStrictEqual([
        "unkind",
        "unnew",
        "wraper",
        "kinder",
        "unsinge",
      ]);
      expect(candidates[0]).toMatchObject({
        flags: { newSense: true, partOfSpeechMatches: true },
        wordId: await wordIdOf("unkind"),
      });
      expect(candidates[3]?.scores.score).toBe(0.2);
    });

    it("prints the same JSON keys in the same order", async () => {
      expect.hasAssertions();

      const result = await service.syntax({
        description: DESCRIPTION,
        includeDictionary: true,
        limit: 2,
      });
      const parsed = JSON.parse(
        renderSyntaxService.renderSyntax(result, "json"),
      ) as Record<string, unknown>;

      expect(Object.keys(parsed)).toStrictEqual([...SYNTAX_RESULT_KEYS]);
      expect(renderSyntaxService.renderSyntax(result, "markdown")).toContain(
        "## 1. unkind (existing word)",
      );
    });

    it("answers in a new graph thread every time, never resuming one", async () => {
      expect.hasAssertions();

      const { schema } = database.module.get(CheckpointerService).connection();
      const threads = async (): Promise<number> => {
        const [row] = await database.dataSource.query<{ count: string }[]>(
          `select count(distinct thread_id) as count from "${schema}".checkpoints`,
        );

        return Number(row?.count);
      };

      await service.syntax({ description: DESCRIPTION });

      const first = await threads();

      await service.syntax({ description: DESCRIPTION });

      expect(first).toBeGreaterThan(0);
      await expect(threads()).resolves.toBe(first + 1);
    });
  });

  describe("meaning blocking", () => {
    it("drops a candidate another word's meaning blocks, names it, and never sends it for commentary", async () => {
      expect.hasAssertions();

      model.blocked = ["unnew"];

      const result = await service.syntax({
        description: DESCRIPTION,
      });

      expect(result.blocked).toStrictEqual(["unnew"]);
      expect(result.candidates.map(({ form }) => form)).not.toContain("unnew");
      expect(result.candidates[0]?.form).toBe("kinder");
      expect(model.prompts.at(-1)).not.toContain('form="unnew"');
      expect(model.tiers.at(-1)).toBe("generative");
    });

    it("answers none-left when the judge blocks every gap and existing words are hidden", async () => {
      expect.hasAssertions();

      model.blocked = ["unnew", "unsinge", "kinder", "fairer", "wraper"];

      const result = await service.syntax({ description: DESCRIPTION });

      expect(result).toMatchObject({
        blocked: ["kinder", "fairer", "unnew", "wraper", "unsinge"],
        candidates: [],
        composed: 10,
        eligible: 0,
        reason: "none-left",
      });
      expect(model.tiers).toStrictEqual(["validator"]);
    });
  });

  describe("a model failing", () => {
    it("composes without a meaning check when the judge's quota is spent, and says so", async () => {
      expect.hasAssertions();

      model.judgeFailure = new DailyQuotaExhaustedError(50);

      const result = await service.syntax({ description: DESCRIPTION });

      expect(result).toMatchObject({
        meaningJudged: false,
        notes: [...FEW_MATCHES, SYNTAX_NOTES.meaningQuota],
        quotaExhausted: true,
        reason: null,
      });
      expect(result.candidates).toHaveLength(5);
      expect(result.candidates[0]?.commentary).not.toBeNull();
      expect(
        result.candidates.every(({ flags }) => flags.blockedByMeaning === null),
      ).toBe(true);
    });

    it("composes without a meaning check when the judge fails some other way", async () => {
      expect.hasAssertions();

      model.judgeFailure = new Error("provider unavailable");

      const result = await service.syntax({ description: DESCRIPTION });

      expect(result.meaningJudged).toBe(false);
      expect(result.notes).toStrictEqual([
        ...FEW_MATCHES,
        `${SYNTAX_NOTES.meaningFailed}: provider unavailable`,
      ]);
      expect(result.quotaExhausted).toBe(false);
    });

    it("lists a candidate the commentary left out with the reason, and the others with theirs", async () => {
      expect.hasAssertions();

      model.omitted = "unnew";

      const { candidates } = await service.syntax({ description: DESCRIPTION });
      const omitted = candidates.find(({ form }) => form === "unnew");

      expect(omitted).toMatchObject({ commentary: null, rationale: null });
      expect(omitted?.commentaryFailure).toBe(
        "The reply gave nothing for the candidate",
      );
      expect(
        candidates.filter(({ commentary }) => commentary !== null),
      ).toHaveLength(4);
    });

    it("lists the candidates with no commentary and a note when the commentary request fails", async () => {
      expect.hasAssertions();

      model.commentFailure = new DailyQuotaExhaustedError(50);

      const result = await service.syntax({ description: DESCRIPTION });

      expect(result).toMatchObject({
        meaningJudged: true,
        model: null,
        notes: [...FEW_MATCHES, SYNTAX_NOTES.commentaryQuota],
        quotaExhausted: true,
      });
      expect(result.candidates).toHaveLength(5);
      expect(
        result.candidates.every(({ commentary }) => commentary === null),
      ).toBe(true);
    });
  });

  describe("an empty answer", () => {
    it("says nothing is embedded when the model embedded no sense", async () => {
      expect.hasAssertions();

      await database.dataSource.query(
        `update senses set embedding_model = 'another/model'`,
      );
      await database.dataSource.query(
        "update morpheme_senses set embedding_model = 'another/model'",
      );

      await expect(
        service.syntax({ description: DESCRIPTION }),
      ).resolves.toMatchObject({
        candidates: [],
        reason: "no-embeddings",
      });
    });

    it("says nothing is near when the only embedded senses are no morphemes", async () => {
      expect.hasAssertions();

      await database.dataSource.query(
        `update senses set embedding = null, embedding_model = null,
                embedding_dimensions = null, embedding_version = null`,
      );
      await database.dataSource.query(
        "update morpheme_senses set embedding = null, embedding_model = null",
      );
      await place(await senseOf("unkind", "adj", 0), ANGLES.derived);

      await expect(
        service.syntax({ description: DESCRIPTION }),
      ).resolves.toMatchObject({ candidates: [], reason: "no-matches" });
    });

    it("says no affix matched when only roots are embedded, with no model call", async () => {
      expect.hasAssertions();

      await database.dataSource.query(
        `update senses set embedding = null, embedding_model = null,
                embedding_dimensions = null, embedding_version = null`,
      );
      await database.dataSource.query(
        "update morpheme_senses set embedding = null, embedding_model = null",
      );
      await placeMorphemes("roots");

      await expect(
        service.syntax({ description: DESCRIPTION }),
      ).resolves.toMatchObject({
        candidates: [],
        composed: 0,
        reason: "no-affixes",
      });
      expect(model.tiers).toStrictEqual([]);
    });
  });

  describe("a bad request or configuration", () => {
    it("refuses a bad request in plain words", async () => {
      expect.hasAssertions();

      await expect(
        service.syntax({ description: DESCRIPTION, limit: 11 }),
      ).rejects.toThrow(SyntaxInputError);
      await expect(service.syntax({ description: " " })).rejects.toThrow(
        /Cannot read the request/u,
      );
    });

    it("types an unset embedding model as a configuration error", async () => {
      expect.hasAssertions();

      const unset = new ScriptedModel();

      Object.defineProperty(unset, "embeddingModel", {
        get(): string {
          throw new ZodError([]);
        },
      });

      await expect(
        serviceOver(unset).syntax({ description: DESCRIPTION }),
      ).rejects.toThrow(SyntaxConfigurationError);
    });
  });
});
