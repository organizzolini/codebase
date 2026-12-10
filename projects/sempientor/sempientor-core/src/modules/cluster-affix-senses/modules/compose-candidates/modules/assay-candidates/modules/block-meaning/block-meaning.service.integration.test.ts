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

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { DeterministicModelService } from "../../../../../../../deterministic-model/deterministic-model.service";
import { hashVector } from "../../../../../../../deterministic-model/deterministic-model.utilities";
import { EmbedSensesService } from "../../../../../../../embed-senses/embed-senses.service";
import { vectorLiteral } from "../../../../../../../embed-senses/embed-senses.utilities";
import { IngestionModule } from "../../../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../../../ingestion/ingestion.service";
import { MorphemizeModule } from "../../../../../../../morphemize/morphemize.module";
import { MorphemizeService } from "../../../../../../../morphemize/morphemize.service";
import { SimilarSensesService } from "../../../../../../../similar-senses/similar-senses.service";
import { ClusterAffixSensesModule } from "../../../../../../cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../../../../../../cluster-affix-senses.service";
import { ComposeCandidatesModule } from "../../../../compose-candidates.module";
import { ComposeCandidatesService } from "../../../../compose-candidates.service";
import { AssayCandidatesModule } from "../../assay-candidates.module";
import { AssayCandidatesService } from "../../assay-candidates.service";
import { AttestCandidatesModule } from "../attest-candidates/attest-candidates.module";
import { AttestCandidatesService } from "../attest-candidates/attest-candidates.service";
import { ModelVerdictsModule } from "../model-verdicts/model-verdicts.module";
import { ModelVerdictsService } from "../model-verdicts/model-verdicts.service";

import { MeaningEmbeddingCountError } from "./block-meaning.constants";
import { BlockMeaningService } from "./block-meaning.service";
import { chunk, judgedInput, judgmentPrompt } from "./block-meaning.utilities";

import type { NeighboredCandidate } from "./block-meaning.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The fixtures directory of the project. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../../../../../testing/fixtures",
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
        new SimilarSensesService(database.dataSource, model),
        model,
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
         from senses s join words w on w.id = s.word_id
        order by s.id limit $1`,
      [described.length],
    );

    for (const [index, { description }] of described.entries()) {
      await database.dataSource.query(
        "update senses set embedding = $2::halfvec(4096) where id = $1",
        [senses[index]?.id, vectorLiteral(hashVector(description, WIDTH))],
      );
    }

    return described.map((candidate, index) => ({
      ...candidate,
      neighbors: [
        {
          gloss: senses[index]?.gloss ?? "",
          lemma: senses[index]?.lemma ?? "",
          partOfSpeech: senses[index]?.partOfSpeech ?? "",
          senseId: senses[index]?.id ?? "",
        },
      ],
    }));
  }

  /** The judge's reply to every group of the candidates: the listed ones are carried, the rest are not. */
  function replies(
    candidates: NeighboredCandidate[],
    groupSize: number,
    carried: ReadonlySet<string>,
    omitted: ReadonlySet<string> = new Set(),
  ): Record<string, unknown> {
    return Object.fromEntries(
      chunk(candidates, groupSize).map((group) => [
        judgmentPrompt(group.map((candidate) => judgedInput(candidate))),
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
      "truncate table surveys, ingestion_checkpoints, morphemes, senses, pronunciations, words cascade",
    );
    await database.module.get(IngestionService).ingest({
      identity: "lexicon",
      stream: stream([...wordLines, ...baseLines]),
    });
    await database.module
      .get(MorphemizeService)
      .morphemize({ identity: "lexicon", stream: stream(wordLines) });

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
         from morphemes m where m.id = s.morpheme_id`,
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
      model: "deterministic/replay",
      passed: 3,
      pending: 5,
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

    const [rest] = chunk(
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
