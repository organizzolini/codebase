import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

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
  DataSource,
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { clusterAffixSenses } from "../../../../../../../testing/affixes";
import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../../../testing/line-files";
import { addSingWord } from "../../../../../../../testing/review-survey";
import { IngestionModule } from "../../../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../../../core/modules/ingestion/ingestion.service";
import { MorphemizeModule } from "../../../../../core/modules/morphemize/morphemize.module";
import { MorphemizeService } from "../../../../../core/modules/morphemize/morphemize.service";
import { DiscoverAffixesModule } from "../../../../../discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../../../../../discover-affixes/discover-affixes.service";
import { EmbeddingWidthError } from "../../../../../embed-senses/embed-senses.constants";
import { VectorsService } from "../../../../../embed-senses/modules/vectors/vectors.service";
import { ClusterAffixSensesModule } from "../../../../../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../../../../../induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service";
import { NO_USAGE } from "../../../../../model/model.constants";
import { DeterministicModelService } from "../../../../../model/modules/deterministic-model/deterministic-model.service";
import { SimilarSensesService } from "../../../../../similar-senses/similar-senses.service";
import { LearnPhonotacticsService } from "../../../../../survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service";
import { TranscriptionsService } from "../../../../../survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service";
import { ScoreWordlikenessService } from "../../../../../survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service";
import { MeaningEmbeddingCountError } from "../../../../compose-coinages.constants";
import { ComposeReadingsService } from "../../../compose-readings/compose-readings.service";
import { DescribePartsService } from "../../../define-coinages/modules/describe-parts/describe-parts.service";

import { MeaningJudgeCountError } from "./compose-candidates-from-matches.constants";
import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";
import { ScreenCandidatesService } from "./modules/screen-candidates/screen-candidates.service";

import type {
  MatchedAffix,
  MatchedRoot,
} from "../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type { MeaningJudge } from "./compose-candidates-from-matches.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const PROVIDERS = [TranscriptionsService];

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The fixture directory, whose entries are unmodified extracts of English Wiktionary. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures",
);

/** The model every placed embedding claims, the deterministic model's own. */
const BASE_MODEL = "deterministic/text-hash";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** A synthetic `-er` entry: no fixture has one, nor a pronunciation. */
const SYNTHETIC_ER_ENTRY = JSON.stringify({
  lang_code: "en",
  pos: "suffix",
  senses: [{ glosses: ["Forms nouns meaning one who does the verb."] }],
  word: "-er",
});

/** Similarity given each match; sums stay exact in binary. */
const SIMILARITY = {
  er: 0.25,
  fair: 0.625,
  kind: 0.75,
  new: 0.5,
  singe: 0.25,
  un: 0.5,
  wrap: 0.375,
} as const;

/** Composed forms an attested word is spelled as. */
const ATTESTED = ["newer", "singer", "unfair", "unkind", "unwrap"];

/** The forms no word is spelled as. */
const UNATTESTED = ["kinder", "fairer", "unnew", "unsinge", "wraper"];

/** A vector along one axis, varied a little, to place a fixture sense for clustering. */
function axis(dimension: number, variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[dimension] = 1;
  vector[dimension + 10] = 0.05 * variation;

  return vector;
}

describe(ComposeCandidatesFromMatchesService, () => {
  let learnPhonotacticsService: LearnPhonotacticsService;
  let transcriptionsService: TranscriptionsService;
  let vectorsService: VectorsService;
  let scoreWordlikenessService: ScoreWordlikenessService;

  let database: DatabaseTestingModule;
  let model: DeterministicModelService;
  let service: ComposeCandidatesFromMatchesService;
  let matches: { affixes: MatchedAffix[]; roots: MatchedRoot[] };

  /** The lines of a fixture, whole. */
  async function lines(name: string): Promise<string[]> {
    const text = await readFile(path.join(FIXTURES, name), "utf8");

    return text.split("\n").filter(Boolean);
  }

  /** A stream of lines. */
  function stream(rows: string[]): Readable {
    return Readable.from(rows.map((row) => `${row}\n`));
  }

  /** A root as the matcher returns it, from its first word of the part of speech. */
  async function rootOf(
    form: keyof typeof SIMILARITY,
    partOfSpeech: string,
  ): Promise<MatchedRoot> {
    const [row] = await database.dataSource.query<
      Omit<MatchedRoot, "form" | "partOfSpeech" | "similarity">[]
    >(
      `select m.id as "morphemeId", w.id as "wordId", s.id as "senseId", s.gloss, w.lemma
         from morphemes m
         join words w on w.language = m.language and lower(w.lemma) = m.form
          and w.part_of_speech = $2
         join senses s on s.word_id = w.id
        where m.kind = 'root' and m.form = $1
        order by w.etymology_number, s.position limit 1`,
      [form, partOfSpeech],
    );

    return {
      ...(row as MatchedRoot),
      form,
      partOfSpeech,
      similarity: SIMILARITY[form],
    };
  }

  /** An affix as the matcher returns it, from its first induced sense. */
  async function affixOf(
    form: "er" | "un",
    kind: "prefix" | "suffix",
  ): Promise<MatchedAffix> {
    const [row] = await database.dataSource.query<
      Pick<MatchedAffix, "gloss" | "memberCount" | "morphemeId" | "senseId">[]
    >(
      `select a.id as "morphemeId", m.id as "senseId",
              coalesce(m.definition, '') as gloss,
              (select count(*) from morpheme_sense_members x
                where x.sense_id in (select id from morpheme_senses where morpheme_id = a.id))::int as "memberCount"
         from morphemes a
         join morpheme_senses m on m.morpheme_id = a.id
        where a.kind::text = $2 and a.form = $1
        order by m.position limit 1`,
      [form, kind],
    );

    return {
      ...(row as MatchedAffix),
      form,
      kind,
      similarity: SIMILARITY[form],
    };
  }

  /** Learns phonotactic statistics from the stored pronunciations of the lemmas, or from the given transcriptions. */
  async function learn(source: string[] | { lemmas: string[] }): Promise<void> {
    const stored = Array.isArray(source)
      ? []
      : await database.dataSource.query<{ ipa: string }[]>(
          `select p.ipa from pronunciations p join words w on w.id = p.word_id
            where w.lemma = any($1::text[]) and p.ipa like '/%/'`,
          [source.lemmas],
        );
    const transcriptions = Array.isArray(source)
      ? source
      : stored.map(({ ipa }) => ipa);
    const counts = learnPhonotacticsService.emptyCounts();

    for (const ipa of transcriptions) {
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

  /** Gives the first sense of an attested word the vector of a text. */
  async function place(
    lemma: string,
    partOfSpeech: string,
    text: string,
  ): Promise<void> {
    const { output } = await model.embed([text]);

    await database.dataSource.query(
      `update senses set embedding = $3::halfvec(${WIDTH}), embedding_model = $4,
              embedding_dimensions = ${WIDTH}, embedding_version = 'test'
        where id = (select s.id from senses s join words w on w.id = s.word_id
                     where w.lemma = $1 and w.part_of_speech = $2
                     order by w.etymology_number, s.position limit 1)`,
      [
        lemma,
        partOfSpeech,
        vectorsService.vectorLiteral(output.vectors[0] ?? []),
        BASE_MODEL,
      ],
    );
  }

  beforeAll(async () => {
    ({ instance: learnPhonotacticsService } = await buildTestingModule(
      LearnPhonotacticsService,
      { mocks: [DataSource], providers: PROVIDERS },
    ));
    ({ instance: transcriptionsService } = await buildTestingModule(
      TranscriptionsService,
    ));
    ({ instance: vectorsService } = await buildTestingModule(VectorsService));
    ({ instance: scoreWordlikenessService } = await buildTestingModule(
      ScoreWordlikenessService,
      { mocks: [DataSource], providers: PROVIDERS },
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
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    model = new DeterministicModelService();
    service = new ComposeCandidatesFromMatchesService(
      database.dataSource,
      model,
      new ComposeReadingsService(),
      new ScoreWordlikenessService(
        database.dataSource,
        new TranscriptionsService(),
      ),
      new SimilarSensesService(
        database.dataSource,
        model,
        new VectorsService(),
      ),
      new DescribePartsService(),
      new ScreenCandidatesService(new TranscriptionsService()),
      new VectorsService(),
    );

    const words = await lines("wiktionary/affix-sense-lexicon.jsonl");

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
    matches = {
      affixes: [await affixOf("un", "prefix"), await affixOf("er", "suffix")],
      roots: [
        await rootOf("kind", "adj"),
        await rootOf("fair", "adj"),
        await rootOf("new", "adj"),
        await rootOf("wrap", "verb"),
        await rootOf("singe", "verb"),
      ],
    };
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    vi.restoreAllMocks();
    await database.dataSource.query(
      `truncate table phonotactic_segments, phonotactic_biphones, corpus_frequencies`,
    );
    await database.dataSource.query(
      `update senses set embedding = null, embedding_model = null,
              embedding_dimensions = null, embedding_version = null`,
    );
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  describe("composition", () => {
    it("attaches each affix to the roots whose part of speech its senses select, best fit first", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind", "fair", "wrap", "singe"] });

      const { candidates, counts, reason } = await service.compose(matches);

      expect(reason).toBeNull();
      expect(candidates.map(({ form }) => form)).toStrictEqual([
        "unkind",
        "unfair",
        "kinder",
        "unnew",
        "fairer",
        "unwrap",
        "newer",
        "unsinge",
        "wraper",
        "singer",
      ]);
      expect(counts).toMatchObject({ composed: 10, composedBeforeCap: 10 });
    });

    it("describes each part with its matched sense, similarity and productivity, and scores fit as their mean", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind"] });

      const { candidates } = await service.compose(matches);
      const unkind = candidates.find(({ form }) => form === "unkind");

      expect(unkind?.fit).toBe(0.625);
      expect(unkind?.productivity).toBe(7);
      expect(unkind?.parts).toMatchObject([
        {
          form: "un",
          kind: "prefix",
          memberCount: 7,
          position: 0,
          similarity: 0.5,
        },
        { form: "kind", kind: "root", memberCount: null, position: 1 },
      ]);
      expect(unkind?.parts[0]?.appliedSenseId).toMatch(/^[\da-f-]{36}$/u);
      expect(unkind?.parts[0]?.matchedSenseId).toBe(
        matches.affixes[0]?.senseId,
      );
    });

    it("drops a silent e and joins a prefix unchanged", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "singe"] });

      const { candidates } = await service.compose(matches);
      const forms = candidates.map(({ form }) => form);

      expect(forms).toContain("singer");
      expect(forms).toContain("unsinge");
    });

    it("stacks a second affix at depth two", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "kind"] });

      const { candidates } = await service.compose({
        ...matches,
        maximumDepth: 2,
        roots: matches.roots.slice(0, 1),
      });
      const stacked = candidates.find(({ form }) => form === "unkinder");

      expect(candidates.map(({ form }) => form)).toStrictEqual([
        "unkind",
        "kinder",
        "unkinder",
      ]);
      expect(stacked?.parts.map(({ form }) => form)).toStrictEqual([
        "un",
        "kind",
        "er",
      ]);
      expect(stacked?.productivity).toBe(2);
    });

    it("keeps only the best candidates under the cap and says how many there were", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind", "fair"] });

      const { candidates, counts } = await service.compose({
        ...matches,
        maximumCandidates: 4,
      });

      expect(candidates.map(({ form }) => form)).toStrictEqual([
        "unkind",
        "unfair",
        "kinder",
        "unnew",
      ]);
      expect(counts.composed).toBe(4);
      expect(counts.composedBeforeCap).toBe(10);
    });

    it("composes the same candidates in the same order each time", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind", "fair", "wrap", "singe"] });

      const first = await service.compose(matches);
      const second = await service.compose({
        ...matches,
        affixes: matches.affixes.toReversed(),
        roots: matches.roots.toReversed(),
      });

      expect(second).toStrictEqual(first);
    });

    it("skips an affix with fewer members than the productivity floor", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind", "fair", "wrap", "singe"] });

      const { affixesSkipped, candidates } = await service.compose({
        ...matches,
        minimumProductivity: 3,
      });

      expect(affixesSkipped).toBe(1);
      expect(candidates.every(({ form }) => form.startsWith("un"))).toBe(true);
    });

    it("composes nothing when no affix reaches the floor or no root has a selected part of speech", async () => {
      expect.hasAssertions();

      await expect(
        service.compose({ ...matches, minimumProductivity: 8 }),
      ).resolves.toMatchObject({
        affixesSkipped: 2,
        candidates: [],
        reason: "no-composable",
      });

      const noun = {
        ...(await rootOf("kind", "adj")),
        partOfSpeech: "noun",
      };

      await expect(
        service.compose({ ...matches, roots: [noun] }),
      ).resolves.toMatchObject({
        affixesSkipped: 0,
        candidates: [],
        reason: "no-composable",
      });
    });

    it("composes nothing from no roots or no affixes, with the reason", async () => {
      expect.hasAssertions();

      await expect(
        service.compose({ ...matches, roots: [] }),
      ).resolves.toMatchObject({
        candidates: [],
        counts: { composed: 0 },
        reason: "no-roots",
      });
      await expect(
        service.compose({ ...matches, affixes: [] }),
      ).resolves.toMatchObject({
        candidates: [],
        reason: "no-affixes",
      });
    });

    it("refuses invalid input", async () => {
      expect.hasAssertions();

      for (const bad of [
        { maximumDepth: 3 },
        { maximumDepth: 0 },
        { maximumCandidates: 0 },
        { minimumProductivity: 0 },
        { minimumWordlikeness: 2 },
        { neighbors: 0 },
        { extra: true },
        { roots: [{ form: "kind" }] },
        { affixes: [{ ...matches.affixes[0], memberCount: -1 }] },
      ]) {
        await expect(
          service.compose({ ...matches, ...bad } as never),
        ).rejects.toThrow(ZodError);
      }
    });
  });

  describe("form blocking", () => {
    it("flags the candidates an attested word is spelled as, with the word, and counts the rest", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind", "fair", "wrap", "singe"] });

      const { candidates, counts } = await service.compose(matches);
      const flagged = candidates
        .filter(({ flags }) => flags.attested)
        .map(({ form }) => form);
      const [unkindWord] = await database.dataSource.query<{ id: string }[]>(
        "select id from words where lemma = 'unkind'",
      );
      const unkind = candidates.find(({ form }) => form === "unkind");

      expect(flagged.toSorted()).toStrictEqual(ATTESTED);
      expect(unkind).toMatchObject({
        flags: { attested: true, belowFloor: null, blockedByMeaning: null },
        meaning: null,
        occupants: [{ partOfSpeech: "adj", wordId: unkindWord?.id }],
        phonotactics: { score: null, transcription: null, unseen: null },
        reasons: ["attested"],
      });
      expect(counts).toMatchObject({ afterForm: 5, composed: 10 });
    });

    it("folds a capitalised lemma to attest a lower-case candidate", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind", "fair", "wrap", "singe"] });
      await database.dataSource.query(
        "update words set lemma = 'Unkind' where lemma = 'unkind'",
      );

      const { candidates } = await service.compose(matches);

      expect(candidates.find(({ form }) => form === "unkind")).toMatchObject({
        flags: { attested: true },
        occupants: [{ partOfSpeech: "adj" }],
      });
    });

    it("flags a candidate only the corpus attests, with its count, and none the corpus lacks", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind", "fair", "wrap", "singe"] });
      await database.dataSource.query(
        `insert into corpus_frequencies (language, word, occurrences)
         values ('en', 'Unnew', 5), ('de', 'unsinge', 9)`,
      );

      const { candidates, counts } = await service.compose(matches);
      const unnew = candidates.find(({ form }) => form === "unnew");

      expect(unnew).toMatchObject({
        corpusOccurrences: 5,
        flags: { attested: true },
        occupants: [],
        reasons: ["attested"],
      });
      expect(candidates.find(({ form }) => form === "unsinge")).toMatchObject({
        corpusOccurrences: null,
        flags: { attested: false },
      });
      expect(
        candidates.find(({ form }) => form === "unkind")?.corpusOccurrences,
      ).toBeNull();
      expect(counts.afterForm).toBe(4);

      const strict = await service.compose({
        ...matches,
        minimumOccurrences: 6,
      });

      expect(
        strict.candidates.find(({ form }) => form === "unnew")?.flags.attested,
      ).toBe(false);
    });

    it("loads no phonotactic model when every candidate is attested", async () => {
      expect.hasAssertions();

      const { candidates, counts } = await service.compose({
        ...matches,
        affixes: matches.affixes.slice(0, 1),
        roots: matches.roots.slice(0, 1),
      });

      expect(candidates.map(({ form }) => form)).toStrictEqual(["unkind"]);
      expect(counts).toMatchObject({ afterForm: 0, afterPhonotactics: 0 });
    });
  });

  describe("phonotactics", () => {
    it("scores an unattested candidate said as its parts are, with the scorer and the learned model", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind", "fair", "wrap", "singe"] });

      const { candidates } = await service.compose(matches);
      const unnew = candidates.find(({ form }) => form === "unnew");
      const learned = await new ScoreWordlikenessService(
        database.dataSource,
        new TranscriptionsService(),
      ).loadModel();
      const expected = scoreWordlikenessService.scoreSyllables(
        learned,
        new TranscriptionsService().parseTranscription(
          unnew?.phonotactics.transcription ?? "",
        ) ?? [],
      );

      expect(unnew?.phonotactics.transcription).toMatch(/^\/[aʌ]n\.n/u);
      expect(unnew?.phonotactics.score).toBe(expected.score);
      expect(unnew?.phonotactics.unseen).toBe(expected.unseen);
      expect(unnew?.flags).toMatchObject({
        attested: false,
        belowFloor: false,
      });
    });

    it("leaves a candidate without a score when a part has no pronunciation, and keeps it", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new", "kind"] });

      const { candidates } = await service.compose(matches);
      const kinder = candidates.find(({ form }) => form === "kinder");

      expect(kinder).toMatchObject({
        flags: { attested: false, belowFloor: null },
        phonotactics: { score: null, transcription: null, unseen: null },
        reasons: ["no-pronunciation"],
      });
    });

    it("flags a candidate that scores at or below the given floor", async () => {
      expect.hasAssertions();

      await learn({ lemmas: ["un-", "new"] });

      const open = await service.compose(matches);
      const scoreOf = (form: string): number =>
        open.candidates.find((candidate) => candidate.form === form)
          ?.phonotactics.score ?? Number.NaN;
      const floor = (scoreOf("unnew") + scoreOf("unsinge")) / 2;

      expect(scoreOf("unsinge")).toBeLessThan(scoreOf("unnew"));

      const { candidates, counts } = await service.compose({
        ...matches,
        minimumWordlikeness: floor,
      });

      expect(
        candidates
          .filter(({ flags }) => flags.belowFloor === true)
          .map(({ form }) => form),
      ).toStrictEqual(["unsinge"]);
      expect(
        candidates.find(({ form }) => form === "unsinge")?.reasons,
      ).toStrictEqual(["below-floor"]);
      expect(counts).toMatchObject({ afterForm: 5, afterPhonotactics: 4 });
    });

    it("by default flags only a candidate no learned event describes", async () => {
      expect.hasAssertions();

      await learn(["/ˈbæt/"]);

      const { candidates } = await service.compose(matches);

      expect(
        candidates
          .filter(({ flags }) => flags.belowFloor === true)
          .map(({ form }) => form)
          .toSorted(),
      ).toStrictEqual(["unnew", "unsinge"]);
    });

    it("fails, naming the command to run, when nothing is learned", async () => {
      expect.hasAssertions();

      await expect(service.compose(matches)).rejects.toThrow(
        /learn-phonotactics/u,
      );
    });
  });

  describe("meaning blocking", () => {
    /** The first candidate's description, which the nearest sense is placed at. */
    async function describedUnnew(): Promise<string> {
      const { candidates } = await service.compose(matches);

      return (
        candidates.find(({ form }) => form === "unnew")?.meaning?.description ??
        ""
      );
    }

    beforeEach(async () => {
      await learn({ lemmas: ["un-", "new", "kind", "fair", "wrap", "singe"] });
    });

    it("finds the nearest senses of other words, never its own roots or affix entries, and leaves the verdict to a judge", async () => {
      expect.hasAssertions();

      const description = await describedUnnew();

      expect(description).toMatch(/^un- \+ new \(/u);

      await place("wrap", "verb", description);
      await place("new", "adj", description);
      await place("un-", "prefix", description);

      const { candidates, counts } = await service.compose(matches);
      const unnew = candidates.find(({ form }) => form === "unnew");

      expect(unnew?.meaning?.description).toBe(description);
      expect(unnew?.meaning?.neighbors[0]).toMatchObject({
        lemma: "wrap",
        partOfSpeech: "verb",
      });
      expect(unnew?.meaning?.nearestSimilarity).toBeCloseTo(1, 2);
      expect(
        unnew?.meaning?.neighbors.some(({ lemma }) =>
          ["new", "un-"].includes(lemma),
        ),
      ).toBe(false);
      expect(unnew?.flags.blockedByMeaning).toBeNull();
      expect(counts).toMatchObject({ afterMeaning: 5, meaningChecked: 5 });
    });

    it("flags the candidates the judge says a different word carries, and passes the rest", async () => {
      expect.hasAssertions();

      const description = await describedUnnew();

      await place("wrap", "verb", description);

      const seen: string[][] = [];
      const judge = vi.fn<MeaningJudge>(async (inputs) => {
        seen.push(inputs.map(({ form }) => form));

        const wrapSenses = await database.dataSource.query<{ id: string }[]>(
          `select s.id from senses s join words w on w.id = s.word_id where w.lemma = 'wrap'`,
        );
        const wrapSenseIds = new Set(wrapSenses.map(({ id }) => id));

        return inputs.map(({ neighbors }) =>
          neighbors
            .filter(
              ({ senseId, similarity }) =>
                wrapSenseIds.has(senseId) && similarity > 0.99,
            )
            .map(({ senseId }) => senseId),
        );
      });
      const { candidates, counts } = await service.compose(matches, judge);

      expect(seen).toHaveLength(1);
      expect(seen[0]?.toSorted()).toStrictEqual(UNATTESTED.toSorted());
      expect(candidates.find(({ form }) => form === "unnew")).toMatchObject({
        flags: { attested: false, belowFloor: false, blockedByMeaning: true },
        reasons: ["blocked-by-meaning"],
      });
      expect(
        candidates.find(({ form }) => form === "unsinge")?.flags
          .blockedByMeaning,
      ).toBe(false);
      expect(counts).toMatchObject({ afterMeaning: 4, afterPhonotactics: 5 });
    });

    it("fails when the judge answers for a different number of candidates", async () => {
      expect.hasAssertions();

      await expect(
        service.compose(matches, vi.fn<MeaningJudge>().mockResolvedValue([[]])),
      ).rejects.toThrow(MeaningJudgeCountError);
    });

    it("leaves a candidate unjudged when the judge gives no answer for it", async () => {
      expect.hasAssertions();

      const { candidates } = await service.compose(
        matches,
        vi.fn<MeaningJudge>(async (inputs) => {
          await Promise.resolve();

          return inputs.map(() => undefined);
        }),
      );

      expect(
        candidates.every(({ flags }) => flags.blockedByMeaning === null),
      ).toBe(true);
    });

    it("checks only the best fitting survivors, up to the limit, and not at all at zero", async () => {
      expect.hasAssertions();

      const embed = vi.spyOn(model, "embed");
      const { candidates, counts } = await service.compose({
        ...matches,
        maximumMeaningChecks: 2,
      });

      expect(
        candidates
          .filter(({ meaning }) => meaning !== null)
          .map(({ form }) => form),
      ).toStrictEqual(["kinder", "unnew"]);
      expect(counts.meaningChecked).toBe(2);
      expect(embed).toHaveBeenCalledTimes(1);

      embed.mockClear();

      const none = await service.compose({
        ...matches,
        maximumMeaningChecks: 0,
      });

      expect(none.counts.meaningChecked).toBe(0);
      expect(embed).not.toHaveBeenCalled();
    });

    it("fails on an embedding of the wrong width or too few vectors", async () => {
      expect.hasAssertions();

      vi.spyOn(model, "embed").mockResolvedValueOnce({
        output: { model: BASE_MODEL, vectors: [[1, 2, 3]] },
        usage: NO_USAGE,
      });

      await expect(service.compose(matches)).rejects.toThrow(
        EmbeddingWidthError,
      );

      vi.spyOn(model, "embed").mockResolvedValueOnce({
        output: { model: BASE_MODEL, vectors: [] },
        usage: NO_USAGE,
      });

      await expect(service.compose(matches)).rejects.toThrow(
        MeaningEmbeddingCountError,
      );
    });
  });
});
