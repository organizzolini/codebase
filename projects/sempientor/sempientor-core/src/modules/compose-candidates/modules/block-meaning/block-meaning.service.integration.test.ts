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

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { addSingWord } from "../../../../../testing/review-survey";
import { vectorLiteral } from "../../../../../testing/seeded-vectors";
import { ClusterAffixSensesModule } from "../../../cluster-affix-senses/cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../../../cluster-affix-senses/cluster-affix-senses.service";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../core/modules/ingestion/ingestion.service";
import { MorphemizeModule } from "../../../core/modules/morphemize/morphemize.module";
import { MorphemizeService } from "../../../core/modules/morphemize/morphemize.service";
import { DeterministicModelService } from "../../../deterministic-model/deterministic-model.service";
import { hashVector } from "../../../deterministic-model/deterministic-model.utilities";
import { DiscoverAffixesModule } from "../../../discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../../../discover-affixes/discover-affixes.service";
import { EmbedSensesService } from "../../../embed-senses/embed-senses.service";
import { ComposeCandidatesModule } from "../../compose-candidates.module";
import { ComposeCandidatesService } from "../../compose-candidates.service";
import { AssayCandidatesModule } from "../assay-survey/modules/assay-candidates/assay-candidates.module";
import { AssayCandidatesService } from "../assay-survey/modules/assay-candidates/assay-candidates.service";
import { AttestCandidatesModule } from "../assay-survey/modules/attest-candidates/attest-candidates.module";
import { AttestCandidatesService } from "../assay-survey/modules/attest-candidates/attest-candidates.service";
import { SimilarSensesService } from "../similar-senses/similar-senses.service";

import {
  JUDGE_INSTRUCTIONS,
  MeaningEmbeddingCountError,
} from "./block-meaning.constants";
import { BlockMeaningService } from "./block-meaning.service";
import { ModelVerdictsModule } from "./modules/model-verdicts/model-verdicts.module";
import { ModelVerdictsService } from "./modules/model-verdicts/model-verdicts.service";

import type { NeighboredCandidate } from "./block-meaning.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The fixtures directory of the project. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures",
);

/** The model the cluster vectors claim to come from. */
const CLUSTER_MODEL = "test/controlled-directions";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** The first dimension each direction owns; directions are exactly orthogonal. */
const AXES = {
  agentive: 4,
  comparative: 3,
  negative: 0,
  other: 2,
  reversive: 1,
};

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

/** The stream of `lines`. */
function stream(lines: string[]): Readable {
  return Readable.from(lines.map((line) => `${line}\n`));
}

/** A vector pointing along a direction, varied a little by `variation`. */
function vectorOf(direction: Direction, variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[AXES[direction]] = 1;
  vector[AXES[direction] + 10] = 0.05 * variation;

  return vector;
}

describe(BlockMeaningService, () => {
  let baseLines: string[];
  let database: DatabaseTestingModule;
  let embedded: DeterministicModelService;
  let surveyId: string;
  let verdicts: ModelVerdictsService;
  let wordLines: string[];

  /** A service over the deterministic model, replaying `responses`. */
  function serviceFor(
    responses: Record<string, unknown> = {},
    model = new DeterministicModelService({ responses }),
  ): { model: DeterministicModelService; service: BlockMeaningService } {
    return {
      model,
      service: new BlockMeaningService(
        database.dataSource,
        verdicts,
        new SimilarSensesService(
          database.dataSource,
          model,
          new EmbedSensesService(database.dataSource, model),
        ),
        model,
        new EmbedSensesService(database.dataSource, model),
      ),
    };
  }

  /** The pending candidates of the survey, as the verdicts service offers them. */
  async function pending(
    model = embedded,
  ): Promise<{ form: string; id: string }[]> {
    return verdicts.pendingCandidates({
      assay: "meaning",
      model: model.generationModel,
      modelVersion: model.generationVersion,
      surveyId,
    });
  }

  /**
   * Gives each pending candidate a different word's sense at exactly the vector
   * its description embeds to, and returns the candidates the judge will see.
   */
  async function placeBlockers(): Promise<NeighboredCandidate[]> {
    const { service } = serviceFor();
    const candidates = await pending();
    const described = await service.describeCandidates(candidates);
    const senses = await database.dataSource.query<
      { gloss: string; id: string; lemma: string; partOfSpeech: string }[]
    >(
      `select s.id, s.gloss, w.lemma, w.part_of_speech as "partOfSpeech"
         from senses s join words w on w.id = s.word_id order by s.id`,
    );
    // Each candidate's blocker is a sense of a word that is none of its own roots, used once.
    const chosen: typeof senses = [];

    for (const { description, rootForms } of described) {
      const sense = senses.find(
        ({ id, lemma }) =>
          !rootForms.includes(lemma) && !chosen.some((used) => used.id === id),
      );

      chosen.push(sense ?? { gloss: "", id: "", lemma: "", partOfSpeech: "" });
      await database.dataSource.query(
        "update senses set embedding = $2::halfvec(4096) where id = $1",
        [sense?.id, vectorLiteral(hashVector(description, WIDTH))],
      );
    }

    return described.map((candidate, index) => ({
      ...candidate,
      neighbors: [
        {
          gloss: chosen[index]?.gloss ?? "",
          lemma: chosen[index]?.lemma ?? "",
          partOfSpeech: chosen[index]?.partOfSpeech ?? "",
          senseId: chosen[index]?.id ?? "",
        },
      ],
    }));
  }

  /** The candidates split into consecutive groups of at most `size`. */
  function groupsOf(
    candidates: NeighboredCandidate[],
    size: number,
  ): NeighboredCandidate[][] {
    return Array.from(
      { length: Math.ceil(candidates.length / size) },
      (_, at) => candidates.slice(at * size, (at + 1) * size),
    );
  }

  /** The judge's reply to every group of the candidates: the listed ones are carried, the rest are not. */
  function replies(
    candidates: NeighboredCandidate[],
    groupSize: number,
    carried: ReadonlySet<string>,
    omitted: ReadonlySet<string> = new Set(),
  ): Record<string, unknown> {
    return Object.fromEntries(
      groupsOf(candidates, groupSize).map((group) => [
        promptOf(group),
        {
          judgments: group.flatMap((candidate, index) =>
            omitted.has(candidate.form)
              ? []
              : [
                  {
                    candidate: index + 1,
                    carriedBy: carried.has(candidate.form) ? [1] : [],
                  },
                ],
          ),
        },
      ]),
    );
  }

  /** The prompt the judge is sent for exactly these candidates. */
  function promptOf(group: NeighboredCandidate[]): string {
    return [
      JUDGE_INSTRUCTIONS,
      ...group.map(
        (candidate, index) =>
          `<candidate n="${index + 1}">\n${serviceFor().service.judgedInput(candidate)}\n</candidate>`,
      ),
    ].join("\n\n");
  }

  /** What the verdicts table holds for the survey, by form. */
  async function recorded(): Promise<Record<string, string[]>> {
    const rows = await database.dataSource.query<
      { form: string; model: string; verdict: string; version: string }[]
    >(
      `select c.form, m.verdict::text, m."model", m.model_version as version
         from model_verdicts m join candidates c on c.id = m.candidate_id
        where c.survey_id = $1 order by c.form, m.created_at`,
      [surveyId],
    );

    const history = new Map<string, string[]>();

    for (const { form, model, verdict, version } of rows) {
      history.set(form, [
        ...(history.get(form) ?? []),
        `${verdict} ${model} ${version}`,
      ]);
    }

    return Object.fromEntries(history);
  }

  /** The form and attestation verdicts of the survey, by form. */
  async function deterministicVerdicts(): Promise<Record<string, string>> {
    const rows = await database.dataSource.query<
      { attestation_verdict: string; form: string; form_verdict: string }[]
    >(
      `select form, form_verdict::text, attestation_verdict::text from candidates
        where survey_id = $1 order by form`,
      [surveyId],
    );

    return Object.fromEntries(
      rows.map((row) => [
        row.form,
        `${row.form_verdict}/${row.attestation_verdict}`,
      ]),
    );
  }

  beforeAll(async () => {
    const words = await readFile(
      path.join(FIXTURES, "affix-sense-lexicon.jsonl"),
      "utf8",
    );
    const bases = await readFile(
      path.join(FIXTURES, "composition-lexicon.jsonl"),
      "utf8",
    );

    wordLines = words.split("\n").filter(Boolean);
    baseLines = bases.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        AssayCandidatesModule,
        AttestCandidatesModule,
        ClusterAffixSensesModule,
        ComposeCandidatesModule,
        IngestionModule,
        MorphemizeModule,
        DiscoverAffixesModule,
        ModelVerdictsModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    verdicts = database.module.get(ModelVerdictsService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    embedded = new DeterministicModelService();
    await database.dataSource.query(
      "truncate table surveys, ingestion_checkpoints, affixes, morphemes, senses, pronunciations, words cascade",
    );
    await database.module.get(IngestionService).ingest({
      identity: "lexicon",
      stream: stream([...wordLines, ...baseLines]),
    });
    await database.module
      .get(MorphemizeService)
      .morphemize({ identity: "lexicon", stream: stream(wordLines) });
    await addSingWord(database.dataSource);
    await database.module.get(DiscoverAffixesService).discoverAffixes();
    // Disclosed test input: equal word counts leave every candidate tied among its peers, so form order decides.
    await database.dataSource.query("update affixes set word_count = 1");

    const senses = await database.dataSource.query<
      { id: string; lemma: string; position: number }[]
    >(
      `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id
        order by w.lemma, s.position`,
    );

    // Hand-built vectors are the disclosed test input that makes the clusters.
    await database.dataSource.query(
      `update senses set embedding = v.vector::halfvec(${WIDTH}),
              embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
         from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
      [
        senses.map(({ id }) => id),
        senses
          .map(({ lemma, position }) =>
            vectorOf(directionOf(lemma, position), position),
          )
          .map((vector) => vectorLiteral(vector)),
        CLUSTER_MODEL,
      ],
    );
    await database.module
      .get(ClusterAffixSensesService)
      .clusterAffixSenses({ embeddingModel: CLUSTER_MODEL, minimumWords: 1 });
    // Disclosed test input: affix definitions are induced by a model, which no test calls.
    await database.dataSource.query(
      `update morpheme_senses s set definition = 'sense ' || s.position || ' of ' || m.form
         from affixes m where m.id = s.affix_id`,
    );
    // The senses are now embedded the way a run embeds them, by the deterministic model.
    await new EmbedSensesService(database.dataSource, embedded).embedSenses();

    const composed = await database.module
      .get(ComposeCandidatesService)
      .composeCandidates();

    surveyId = composed.surveyId;
    await database.module
      .get(AssayCandidatesService)
      .assayFormBlocking(surveyId);
    await database.module
      .get(AttestCandidatesService)
      .attestCandidates({ surveyId });
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("describes a candidate from the affix sense's definition and the root's glosses", async () => {
    expect.hasAssertions();

    const { service } = serviceFor();
    const described = await service.describeCandidates(await pending());
    const unnew = described.find(({ form }) => form === "unnew");

    expect(described.map(({ form }) => form)).toStrictEqual([
      "fairer",
      "kinder",
      "unnew",
      "unsinge",
      "wraper",
    ]);
    expect(unnew?.description).toBe(
      "un- (sense 1 of un) + new (Recently made, or created.; Recently made, or created.: Of recent origin; having taken place recently.; Additional; recently discovered.)",
    );
  });

  it("fails the candidates a different word carries and passes the rest, in groups of the given size", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const { model, service } = serviceFor(
      replies(candidates, 2, new Set(["kinder", "unnew"])),
    );
    const embed = vi.spyOn(model, "embed");
    const judge = vi.spyOn(model, "generateStructured");
    const before = await deterministicVerdicts();
    const summary = await service.blockMeaning({
      judgeBatchSize: 2,
      neighbors: 1,
      surveyId,
    });

    expect(summary).toStrictEqual({
      blocked: [
        {
          candidateId: candidates[1]?.candidateId,
          form: "kinder",
          senseIds: [candidates[1]?.neighbors[0]?.senseId],
        },
        {
          candidateId: candidates[2]?.candidateId,
          form: "unnew",
          senseIds: [candidates[2]?.neighbors[0]?.senseId],
        },
      ],
      embedRequests: 1,
      failed: 2,
      judgeRequests: 3,
      lastPlace: 5,
      model: "deterministic/replay",
      passed: 3,
      pending: 5,
      quotaExhausted: false,
      unjudged: 0,
      unsearched: 0,
      version: "deterministic-v1",
    });
    expect(embed).toHaveBeenCalledTimes(1);
    expect(judge).toHaveBeenCalledTimes(3);

    const verdict = (word: string): string =>
      `${word} deterministic/replay deterministic-v1`;

    await expect(recorded()).resolves.toStrictEqual({
      fairer: [verdict("passed")],
      kinder: [verdict("failed")],
      unnew: [verdict("failed")],
      unsinge: [verdict("passed")],
      wraper: [verdict("passed")],
    });
    // Form blocking and attestation are separate records the assay leaves alone.
    await expect(deterministicVerdicts()).resolves.toStrictEqual(before);
  });

  it("asks the model only about candidates both cheaper assays passed", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const { model, service } = serviceFor(replies(candidates, 10, new Set()));
    const judge = vi.spyOn(model, "generateStructured");

    await service.blockMeaning({ neighbors: 1, surveyId });

    const asked = judge.mock.calls.map((call) => call[2]).join("\n");

    // Occupied forms: unkind, unwrap, singer, newer and unfair are attested words.
    for (const form of ["unkind", "unwrap", "singer", "newer"]) {
      expect(asked).not.toContain(`: ${form}\n`);
    }

    expect(Object.keys(await recorded())).toStrictEqual(
      candidates.map(({ form }) => form),
    );
  });

  it("splits the pending candidates across embedding requests of the given size", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    // Groups of two within slices of two: the replies are keyed by the prompt of each group.
    const { model, service } = serviceFor(replies(candidates, 2, new Set()));
    const embed = vi.spyOn(model, "embed");
    const judge = vi.spyOn(model, "generateStructured");
    const summary = await service.blockMeaning({
      embedBatchSize: 2,
      judgeBatchSize: 2,
      neighbors: 1,
      surveyId,
    });

    expect(summary).toMatchObject({ embedRequests: 3, judgeRequests: 3 });
    expect(embed.mock.calls.map((call) => call[0].length)).toStrictEqual([
      2, 2, 1,
    ]);
    expect(judge).toHaveBeenCalledTimes(3);
  });

  it("leaves a candidate the reply omits pending, and a rerun judges only it", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const first = serviceFor(
      replies(candidates, 10, new Set(), new Set(["unsinge"])),
    );

    await expect(
      first.service.blockMeaning({ neighbors: 1, surveyId }),
    ).resolves.toMatchObject({ failed: 0, passed: 4, unjudged: 1 });
    await expect(pending()).resolves.toStrictEqual([
      expect.objectContaining({ form: "unsinge" }),
    ]);

    const [rest] = groupsOf(
      candidates.filter(({ form }) => form === "unsinge"),
      10,
    );
    const second = serviceFor(replies(rest ?? [], 10, new Set(["unsinge"])));
    const judge = vi.spyOn(second.model, "generateStructured");

    await expect(
      second.service.blockMeaning({ neighbors: 1, surveyId }),
    ).resolves.toMatchObject({
      failed: 1,
      judgeRequests: 1,
      passed: 0,
      pending: 1,
    });
    expect(judge).toHaveBeenCalledTimes(1);
    await expect(pending()).resolves.toStrictEqual([]);
  });

  it("does nothing on a rerun when every candidate has this model's verdict", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const { model, service } = serviceFor(replies(candidates, 10, new Set()));

    await service.blockMeaning({ neighbors: 1, surveyId });

    const embed = vi.spyOn(model, "embed");
    const judge = vi.spyOn(model, "generateStructured");

    await expect(
      service.blockMeaning({ neighbors: 1, surveyId }),
    ).resolves.toMatchObject({
      embedRequests: 0,
      judgeRequests: 0,
      pending: 0,
    });
    expect(embed).not.toHaveBeenCalled();
    expect(judge).not.toHaveBeenCalled();
  });

  it("judges again under a new model version and keeps the older verdicts", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const first = serviceFor(replies(candidates, 10, new Set()));

    await first.service.blockMeaning({ neighbors: 1, surveyId });

    const newer = Object.assign(
      new DeterministicModelService({
        responses: replies(candidates, 10, new Set(["unnew"])),
      }),
      { generationVersion: "deterministic-v2" },
    );
    const second = serviceFor({}, newer);

    await expect(
      second.service.blockMeaning({ neighbors: 1, surveyId }),
    ).resolves.toMatchObject({
      failed: 1,
      passed: 4,
      version: "deterministic-v2",
    });

    const history = await recorded();

    expect(history["unnew"]).toStrictEqual([
      "passed deterministic/replay deterministic-v1",
      "failed deterministic/replay deterministic-v2",
    ]);
  });

  it("leaves candidates pending without asking the model when no sense is embedded to search", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update senses set embedding = null, embedding_model = null, embedding_dimensions = null",
    );

    const { model, service } = serviceFor();
    const judge = vi.spyOn(model, "generateStructured");

    await expect(
      service.blockMeaning({ neighbors: 1, surveyId }),
    ).resolves.toMatchObject({
      embedRequests: 1,
      judgeRequests: 0,
      passed: 0,
      pending: 5,
      unsearched: 5,
    });
    expect(judge).not.toHaveBeenCalled();
    await expect(recorded()).resolves.toStrictEqual({});
  });

  it("shows the judge as many similar senses per candidate as asked, best first", async () => {
    expect.hasAssertions();

    const { model, service } = serviceFor();
    const judge = vi.spyOn(model, "generateStructured").mockResolvedValue({
      output: { judgments: [] },
      usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    });

    await expect(
      service.blockMeaning({
        judgeBatchSize: 1,
        limit: 1,
        neighbors: 3,
        surveyId,
      }),
    ).resolves.toMatchObject({ judgeRequests: 1, unjudged: 1 });

    const prompt = judge.mock.calls[0]?.[2] ?? "";

    expect(prompt).toContain("\n3. ");
    expect(prompt).not.toContain("\n4. ");
  });

  it("pages past candidates that stay pending by offset, so they cannot crowd out later ones", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const head = serviceFor({
      [promptOf(candidates.slice(0, 3))]: { judgments: [] },
    });
    const window = { limit: 3, neighbors: 1, surveyId };

    // Three omitted answers: the same three stay at the head of the pending list.
    await expect(head.service.blockMeaning(window)).resolves.toMatchObject({
      passed: 0,
      unjudged: 3,
    });
    await expect(head.service.blockMeaning(window)).resolves.toMatchObject({
      unjudged: 3,
    });

    const tail = serviceFor(
      replies(candidates.slice(3), 10, new Set(["wraper"])),
    );

    await expect(
      tail.service.blockMeaning({ ...window, offset: 3 }),
    ).resolves.toMatchObject({
      failed: 1,
      passed: 1,
      pending: 2,
    });
    await expect(
      tail.service.blockMeaning({ ...window, offset: 5 }),
    ).resolves.toMatchObject({ pending: 0 });
  });

  it("ignores a judgment with a bad value or extra key and leaves only that candidate unjudged", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const { service } = serviceFor({
      [promptOf(candidates)]: {
        judgments: [
          { candidate: 0, carriedBy: [] },
          { candidate: 1, carriedBy: [0] },
          { candidate: 2, carriedBy: [1], extra: "kept out" },
          "nonsense",
          { candidate: 4, carriedBy: [] },
        ],
        note: "extra key",
      },
    });

    await expect(
      service.blockMeaning({ neighbors: 1, surveyId }),
    ).resolves.toMatchObject({
      failed: 1,
      judgeRequests: 1,
      passed: 1,
      unjudged: 3,
    });
    await expect(recorded()).resolves.toStrictEqual({
      kinder: ["failed deterministic/replay deterministic-v1"],
      unsinge: ["passed deterministic/replay deterministic-v1"],
    });
  });

  it("counts a whole group unjudged when its reply fits no schema, and goes on to the next", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const { service } = serviceFor({
      [promptOf(candidates.slice(0, 2))]: { judgments: "none" },
      [promptOf(candidates.slice(2, 4))]: {
        judgments: [
          { candidate: 1, carriedBy: [] },
          { candidate: 2, carriedBy: [] },
        ],
      },
    });

    await expect(
      service.blockMeaning({
        judgeBatchSize: 2,
        limit: 4,
        neighbors: 1,
        surveyId,
      }),
    ).resolves.toMatchObject({ judgeRequests: 2, passed: 2, unjudged: 2 });
    await expect(recorded()).resolves.toStrictEqual({
      unnew: ["passed deterministic/replay deterministic-v1"],
      unsinge: ["passed deterministic/replay deterministic-v1"],
    });
  });

  it("does not swallow an error that is not a schema miss", async () => {
    expect.hasAssertions();

    const { model, service } = serviceFor();

    vi.spyOn(model, "generateStructured").mockRejectedValue(
      new Error("network down"),
    );

    await expect(
      service.blockMeaning({ neighbors: 1, surveyId }),
    ).rejects.toThrow("network down");
  });

  it("ends a run cleanly when the daily quota is spent, keeping the groups already recorded", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const { model, service } = serviceFor(
      replies(candidates, 2, new Set(["kinder"])),
    );
    const judge = vi.spyOn(model, "generateStructured");

    judge.mockImplementationOnce(
      DeterministicModelService.prototype.generateStructured.bind(model),
    );
    judge.mockRejectedValueOnce(new DailyQuotaExhaustedError(1000));

    await expect(
      service.blockMeaning({ judgeBatchSize: 2, neighbors: 1, surveyId }),
    ).resolves.toMatchObject({
      failed: 1,
      judgeRequests: 1,
      passed: 1,
      quotaExhausted: true,
    });
    await expect(recorded()).resolves.toStrictEqual({
      fairer: ["passed deterministic/replay deterministic-v1"],
      kinder: ["failed deterministic/replay deterministic-v1"],
    });
  });

  it("ends a run cleanly when the quota is spent on an embedding request, keeping earlier groups", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const { model, service } = serviceFor(replies(candidates, 2, new Set()));
    const embed = vi.spyOn(model, "embed");

    embed.mockImplementationOnce(
      DeterministicModelService.prototype.embed.bind(model),
    );
    embed.mockRejectedValueOnce(new DailyQuotaExhaustedError(1000));

    await expect(
      service.blockMeaning({
        embedBatchSize: 2,
        judgeBatchSize: 2,
        neighbors: 1,
        surveyId,
      }),
    ).resolves.toMatchObject({
      embedRequests: 1,
      judgeRequests: 1,
      passed: 2,
      quotaExhausted: true,
    });
    await expect(recorded()).resolves.toStrictEqual({
      fairer: ["passed deterministic/replay deterministic-v1"],
      kinder: ["passed deterministic/replay deterministic-v1"],
    });
  });

  it("stops cleanly when the quota is spent before any group is judged", async () => {
    expect.hasAssertions();

    const { model, service } = serviceFor();

    vi.spyOn(model, "embed").mockRejectedValue(
      new DailyQuotaExhaustedError(1000),
    );

    await expect(
      service.blockMeaning({ neighbors: 1, surveyId }),
    ).resolves.toMatchObject({
      judgeRequests: 0,
      quotaExhausted: true,
    });
  });

  it("keeps a candidate's own root out of its similar senses, and shows the judge a different word", async () => {
    expect.hasAssertions();

    const allPending = await pending();
    const unnewPending = allPending.filter(({ form }) => form === "unnew");
    const [unnew] = await serviceFor().service.describeCandidates(unnewPending);
    const [newSense] = await database.dataSource.query<{ id: string }[]>(
      `select s.id from senses s join words w on w.id = s.word_id
        where w.lemma = 'new' order by s.id limit 1`,
    );
    const [other] = await database.dataSource.query<
      { id: string; lemma: string }[]
    >(
      `select s.id, w.lemma from senses s join words w on w.id = s.word_id
        where w.lemma = 'undo' order by s.id limit 1`,
    );
    const direction = hashVector(unnew?.description ?? "", WIDTH);
    const off = hashVector("something else", WIDTH);

    // The root's own sense is the nearest hit; a different word's sense is next.
    await database.dataSource.query(
      "update senses set embedding = $2::halfvec(4096) where id = $1",
      [newSense?.id, vectorLiteral(direction)],
    );
    await database.dataSource.query(
      "update senses set embedding = $2::halfvec(4096) where id = $1",
      [
        other?.id,
        vectorLiteral(
          direction.map(
            (value, index) => value * 0.8 + (off[index] ?? 0) * 0.6,
          ),
        ),
      ],
    );

    const { model, service } = serviceFor();
    const judge = vi.spyOn(model, "generateStructured").mockResolvedValue({
      output: { judgments: [] },
      usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    });

    await service.blockMeaning({
      limit: 1,
      neighbors: 1,
      offset: 2,
      surveyId,
    });

    const prompt = judge.mock.calls[0]?.[2] ?? "";

    expect(prompt).toContain("\nunnew\n");
    expect(prompt).toContain("1. undo (");
    expect(prompt).not.toContain("1. new (");
    expect(prompt).not.toContain("2. ");
  });

  it("keeps a candidate's own affix entry out of its similar senses, and still lets a different word block it", async () => {
    expect.hasAssertions();

    const allPending = await pending();
    const unnewPending = allPending.filter(({ form }) => form === "unnew");
    const [unnew] = await serviceFor().service.describeCandidates(unnewPending);
    // Disclosed test input: the lexicon fixtures hold no affix entry, so one word becomes `un-`.
    const [affix] = await database.dataSource.query<{ id: string }[]>(
      `select s.id from senses s join words w on w.id = s.word_id
        where w.lemma = 'undo' order by s.id limit 1`,
    );

    await database.dataSource.query(
      "update words set lemma = 'un-', part_of_speech = 'prefix' where lemma = 'undo'",
    );

    const [other] = await database.dataSource.query<{ id: string }[]>(
      `select s.id from senses s join words w on w.id = s.word_id
        where w.lemma = 'unfold' order by s.id limit 1`,
    );
    const direction = hashVector(unnew?.description ?? "", WIDTH);
    const off = hashVector("something else", WIDTH);

    // The affix entry is the nearest hit; a different word's sense is next.
    await database.dataSource.query(
      "update senses set embedding = $2::halfvec(4096) where id = $1",
      [affix?.id, vectorLiteral(direction)],
    );
    await database.dataSource.query(
      "update senses set embedding = $2::halfvec(4096) where id = $1",
      [
        other?.id,
        vectorLiteral(
          direction.map(
            (value, index) => value * 0.8 + (off[index] ?? 0) * 0.6,
          ),
        ),
      ],
    );

    const { model, service } = serviceFor();
    const judge = vi.spyOn(model, "generateStructured").mockResolvedValue({
      output: { judgments: [{ candidate: 1, carriedBy: [1] }] },
      usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    });
    const summary = await service.blockMeaning({
      limit: 1,
      neighbors: 1,
      offset: 2,
      surveyId,
    });
    const prompt = judge.mock.calls[0]?.[2] ?? "";

    expect(prompt).toContain("1. unfold (");
    expect(prompt).not.toContain("un- (prefix)");
    expect(summary.blocked).toStrictEqual([
      expect.objectContaining({ form: "unnew", senseIds: [other?.id] }),
    ]);
  });

  it("describes a candidate of two affixes with every part in word order", async () => {
    expect.hasAssertions();

    const composed = await database.module
      .get(ComposeCandidatesService)
      .composeCandidates({ maximumDepth: 2 });
    const { service } = serviceFor();
    const described = await service.describeCandidates(
      await database.dataSource.query(
        "select id, form from candidates where survey_id = $1 and form = 'unfairer'",
        [composed.surveyId],
      ),
    );

    expect(described.map(({ description }) => description)).toStrictEqual([
      "un- (sense 1 of un) + fair (Beautiful, of a pleasing appearance, with a pure and fresh quality.; Unblemished (figuratively or literally); clean and pure; innocent.; Light in color, pale, particularly with regard to skin tone but also referring to blond and red hair.) + -er (sense 0 of er)",
    ]);
    expect(described[0]?.rootForms).toStrictEqual(["fair"]);
  });

  it("describes the affix of a candidate that no morphemes row names", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `delete from morphemization_parts p using affixes a
        where a.id = p.affix_id and a.form = 'er'`,
    );

    const composed = await database.module
      .get(ComposeCandidatesService)
      .composeCandidates();
    const { service } = serviceFor();
    const described = await service.describeCandidates(
      await database.dataSource.query(
        "select id, form from candidates where survey_id = $1 and form = 'kinder'",
        [composed.surveyId],
      ),
    );

    expect(described.map(({ description }) => description)).toStrictEqual([
      expect.stringMatching(
        /^kind \(.+\) \+ -er \(sense 0 of er\)$/u,
      ) as string,
    ]);
  });

  it("records a different input hash when the similar senses differ", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const first = serviceFor(replies(candidates, 10, new Set()));

    await first.service.blockMeaning({ neighbors: 1, surveyId });

    // A new model version makes them pending again; two neighbors instead of one change the input.
    const second = serviceFor(
      {},
      Object.assign(new DeterministicModelService(), {
        generationVersion: "deterministic-v2",
      }),
    );
    const judge = vi
      .spyOn(second.model, "generateStructured")
      .mockResolvedValue({
        output: {
          judgments: candidates.map((_, index) => ({
            candidate: index + 1,
            carriedBy: [],
          })),
        },
        usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      });

    await second.service.blockMeaning({ neighbors: 2, surveyId });

    expect(judge).toHaveBeenCalledTimes(1);

    const rows = await database.dataSource.query<{ hashes: string }[]>(
      `select count(distinct input_hash)::text as hashes from model_verdicts m
         join candidates c on c.id = m.candidate_id where c.form = 'unnew'`,
    );

    expect(rows[0]?.hashes).toBe("2");
  });

  it("refuses a reply that embeds fewer descriptions than it was sent", async () => {
    expect.hasAssertions();

    const { model, service } = serviceFor();

    vi.spyOn(model, "embed").mockResolvedValue({
      output: { model: "deterministic/text-hash", vectors: [] },
      usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    });

    await expect(service.blockMeaning({ surveyId })).rejects.toThrow(
      MeaningEmbeddingCountError,
    );
    await expect(recorded()).resolves.toStrictEqual({});
  });

  it("refuses a batch size past what one embedding request takes", async () => {
    expect.hasAssertions();

    const { service } = serviceFor();

    await expect(
      service.blockMeaning({ embedBatchSize: 501, surveyId }),
    ).rejects.toThrow(ZodError);
  });

  it("finds nothing pending in a survey with no candidates", async () => {
    expect.hasAssertions();

    const { service } = serviceFor();

    await expect(
      service.blockMeaning({
        surveyId: "00000000-0000-7000-8000-000000000000",
      }),
    ).resolves.toMatchObject({ embedRequests: 0, pending: 0 });
  });

  it("limits a run to the given number of pending candidates", async () => {
    expect.hasAssertions();

    const candidates = await placeBlockers();
    const { service } = serviceFor(
      replies(candidates.slice(0, 2), 10, new Set()),
    );

    await expect(
      service.blockMeaning({ limit: 2, neighbors: 1, surveyId }),
    ).resolves.toMatchObject({ passed: 2, pending: 2 });
  });
});
