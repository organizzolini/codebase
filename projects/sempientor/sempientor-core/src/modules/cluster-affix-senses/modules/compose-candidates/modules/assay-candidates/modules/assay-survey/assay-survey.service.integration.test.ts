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

import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../../../../../testing/line-files";
import { addSingWord } from "../../../../../../../../../testing/review-survey";
import { splitsFromWordAffixes } from "../../../../../../../../../testing/splits";
import { DeterministicModelService } from "../../../../../../../deterministic-model/deterministic-model.service";
import { EmbedSensesService } from "../../../../../../../embed-senses/embed-senses.service";
import { vectorLiteral } from "../../../../../../../embed-senses/embed-senses.utilities";
import { GraphRunsService } from "../../../../../../../graph-runs/graph-runs.service";
import { IngestionModule } from "../../../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../../../ingestion/ingestion.service";
import { NO_USAGE } from "../../../../../../../model/model.constants";
import { DiscoverAffixesModule } from "../../../../../../../morphemize/modules/discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../../../../../../../morphemize/modules/discover-affixes/discover-affixes.service";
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
import { BlockMeaningModule } from "../block-meaning/block-meaning.module";
import { BlockMeaningService } from "../block-meaning/block-meaning.service";
import { ModelVerdictsModule } from "../model-verdicts/model-verdicts.module";
import { ModelVerdictsService } from "../model-verdicts/model-verdicts.service";

import { AssaySurveyModule } from "./assay-survey.module";
import { AssaySurveyService } from "./assay-survey.service";

import type { ModelResult } from "../../../../../../../model/model.types";
import type { InferenceTier } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { z } from "zod";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Rebuilding the lexicon, clusters and embeddings per test outlasts the default. */
const SETUP_TIMEOUT_MILLISECONDS = 60_000;

/** The fixtures directory of the project. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../../../../../testing/fixtures",
);

/** The model the cluster vectors claim to come from. */
const CLUSTER_MODEL = "test/controlled-directions";

/** An occurrence floor that keeps fairer, counted once, from attesting. */
const FLOOR = 2;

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

/**
 * The deterministic model with a judge that answers from the prompt it is sent:
 * it fails the candidates named in `blocked`, omits those in `omitted`, and
 * throws the quota error once `allowed` judging requests have gone out.
 */
class ScriptedJudgeModel extends DeterministicModelService {
  allowed = Number.POSITIVE_INFINITY;

  readonly asked: string[] = [];

  readonly blocked = new Set<string>();

  readonly omitted = new Set<string>();

  /** The reply to a prompt: every candidate answered, the blocked ones with sense 1. */
  private reply(prompt: string): { judgments: object[] } {
    return {
      judgments: [
        ...prompt.matchAll(/<candidate n="(\d+)">\n(\S+)\n/gu),
      ].flatMap(([, number, form]) =>
        this.omitted.has(form ?? "")
          ? []
          : [
              {
                candidate: Number(number),
                carriedBy: this.blocked.has(form ?? "") ? [1] : [],
              },
            ],
      ),
    };
  }

  override async generateStructured<Output extends Record<string, unknown>>(
    _tier: InferenceTier,
    schema: z.ZodType<Output>,
    prompt: string,
  ): Promise<ModelResult<Output>> {
    if (this.asked.length >= this.allowed) {
      throw new DailyQuotaExhaustedError(1000);
    }

    this.asked.push(prompt);

    const output = schema.parse(await Promise.resolve(this.reply(prompt)));

    return { output, usage: NO_USAGE };
  }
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

describe(AssaySurveyService, () => {
  let baseLines: string[];
  let database: DatabaseTestingModule;
  let surveyId: string;
  let wordLines: string[];

  /** A survey assay over this model, with the services the module would wire. */
  function serviceFor(model: ScriptedJudgeModel): {
    assay: AssaySurveyService;
    attest: AttestCandidatesService;
    block: BlockMeaningService;
    form: AssayCandidatesService;
  } {
    const form = database.module.get(AssayCandidatesService);
    const attest = database.module.get(AttestCandidatesService);
    const block = new BlockMeaningService(
      database.dataSource,
      database.module.get(ModelVerdictsService),
      new SimilarSensesService(database.dataSource, model),
      model,
    );

    return {
      assay: new AssaySurveyService(form, attest, block, database.dataSource),
      attest,
      block,
      form,
    };
  }

  /** Disclosed test input: `un-` bears more words than `-er`, which ranks its candidates first. */
  async function rankAffixes(): Promise<void> {
    await database.dataSource.query(
      "update affixes set word_count = case form when 'un' then 100 when 'er' then 50 else 1 end",
    );
  }

  /** What the verdicts table holds for the survey, by form. */
  async function judged(): Promise<Record<string, string>> {
    const rows = await database.dataSource.query<
      { form: string; verdict: string }[]
    >(
      `select c.form, m.verdict::text from model_verdicts m
         join candidates c on c.id = m.candidate_id
        where c.survey_id = $1 order by c.form`,
      [surveyId],
    );

    return Object.fromEntries(rows.map(({ form, verdict }) => [form, verdict]));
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
        AssaySurveyModule,
        AttestCandidatesModule,
        BlockMeaningModule,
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
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table surveys, corpus_frequencies, ingestion_checkpoints, affixes, morphemes, senses, pronunciations, words cascade",
    );
    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(stream([...wordLines, ...baseLines]), "jsonl"),
      );
    await database.module
      .get(MorphemizeService)
      .morphemizeFile(await writeStreamFile(stream(wordLines), "jsonl"));
    await addSingWord(database.dataSource);
    await database.module.get(DiscoverAffixesService).discoverAffixes();
    await splitsFromWordAffixes(database.dataSource);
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
    // The senses are embedded the way a run embeds them, by the deterministic model.
    await new EmbedSensesService(
      database.dataSource,
      new DeterministicModelService(),
      database.module.get(GraphRunsService),
    ).embedSenses();
    // Disclosed test input: a counted corpus naming two candidate forms, written for this test.
    await database.module.get(AttestCandidatesService).loadFrequenciesFile({
      path: await writeStreamFile(stream(["kinder\t4", "fairer\t1"]), "tsv"),
    });

    const composed = await database.module
      .get(ComposeCandidatesService)
      .composeCandidates();

    surveyId = composed.surveyId;
  }, SETUP_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("runs form blocking, then attestation, then meaning, and reports what each removed", async () => {
    expect.hasAssertions();

    const model = new ScriptedJudgeModel();
    const { assay, attest, block, form } = serviceFor(model);
    const order = [
      vi.spyOn(form, "assayFormBlocking"),
      vi.spyOn(attest, "attestCandidates"),
      vi.spyOn(block, "blockMeaning"),
    ];

    model.blocked.add("unnew");

    const summary = await assay.assaySurvey({
      judgeBatchSize: 2,
      minimumOccurrences: FLOOR,
      surveyId,
    });

    const calls = order.map((spy) => spy.mock.invocationCallOrder[0] ?? 0);

    expect(calls.every((call) => call > 0)).toBe(true);
    expect(calls).toStrictEqual(calls.toSorted((a, b) => a - b));
    expect(summary.quotaExhausted).toBe(false);
    expect(summary.form).toStrictEqual({ changed: 10, failed: 5, passed: 5 });
    expect(summary.attestation).toStrictEqual({
      assayed: 10,
      both: 0,
      corpusOnly: 1,
      lexiconOnly: 5,
      passed: 4,
    });
    expect(summary.meaning).toMatchObject({
      embedRequests: 1,
      failed: 1,
      judgeRequests: 2,
      pages: 2,
      passed: 3,
      pending: 4,
      unjudged: 0,
      unsearched: 0,
    });
    // Only candidates both cheaper assays passed reach the model: not the occupied, not kinder.
    await expect(judged()).resolves.toStrictEqual({
      fairer: "passed",
      unnew: "failed",
      unsinge: "passed",
      wraper: "passed",
    });
    expect(model.asked.join("\n")).not.toContain("\nkinder\n");
  });

  it("batches model requests: one embedding request and one judging request per group, not per candidate", async () => {
    expect.hasAssertions();

    const model = new ScriptedJudgeModel();
    const { assay } = serviceFor(model);
    const embed = vi.spyOn(model, "embed");

    const summary = await assay.assaySurvey({
      judgeBatchSize: 3,
      minimumOccurrences: FLOOR,
      surveyId,
    });

    // Four candidates reach the model: one embedding request, ceil(4 / 3) judging requests.
    expect(embed).toHaveBeenCalledTimes(1);
    expect(model.asked).toHaveLength(Math.ceil(4 / 3));
    expect(summary.meaning).toMatchObject({
      embedRequests: 1,
      judgeRequests: 2,
      pending: 4,
    });
  });

  it("ends cleanly when the quota is spent, keeping the verdicts already recorded, and a rerun resumes", async () => {
    expect.hasAssertions();

    const model = new ScriptedJudgeModel();
    const { assay } = serviceFor(model);

    model.allowed = 1;
    model.blocked.add("fairer");

    const stopped = await assay.assaySurvey({
      judgeBatchSize: 2,
      minimumOccurrences: FLOOR,
      surveyId,
    });

    expect(stopped.quotaExhausted).toBe(true);
    expect(stopped.meaning).toMatchObject({
      failed: 1,
      judgeRequests: 1,
      passed: 1,
    });
    await expect(judged()).resolves.toStrictEqual({
      fairer: "failed",
      unnew: "passed",
    });

    // The next day: the form and attestation verdicts stand, and only the pending two are judged.
    const next = new ScriptedJudgeModel();
    const resumed = await serviceFor(next).assay.assaySurvey({
      judgeBatchSize: 2,
      minimumOccurrences: FLOOR,
      surveyId,
    });

    expect(resumed.quotaExhausted).toBe(false);
    expect(resumed.form.changed).toBe(0);
    expect(resumed.attestation.assayed).toBe(0);
    expect(resumed.meaning).toMatchObject({ judgeRequests: 1, pending: 2 });
    expect(next.asked).toHaveLength(1);
    expect(Object.keys(await judged())).toStrictEqual([
      "fairer",
      "unnew",
      "unsinge",
      "wraper",
    ]);
  });

  it("raises any error that is not the quota", async () => {
    expect.hasAssertions();

    const model = new ScriptedJudgeModel();
    const { assay } = serviceFor(model);

    vi.spyOn(model, "generateStructured").mockRejectedValue(
      new Error("network down"),
    );

    await expect(
      assay.assaySurvey({ minimumOccurrences: FLOOR, surveyId }),
    ).rejects.toThrow("network down");
  });

  it("takes the window of --limit places and leaves the rest pending for the next offset", async () => {
    expect.hasAssertions();

    const model = new ScriptedJudgeModel();
    const { assay } = serviceFor(model);
    const first = await assay.assaySurvey({
      limit: 3,
      minimumOccurrences: FLOOR,
      surveyId,
    });

    expect(first.meaning).toMatchObject({ pages: 2, passed: 3, pending: 3 });
    expect(Object.keys(await judged())).toStrictEqual([
      "fairer",
      "unnew",
      "unsinge",
    ]);

    const second = await assay.assaySurvey({
      limit: 3,
      minimumOccurrences: FLOOR,
      offset: 3,
      surveyId,
    });

    expect(second.meaning).toMatchObject({ passed: 1, pending: 1 });
    expect(Object.keys(await judged())).toHaveLength(4);
  });

  it("pages past a candidate the judge leaves unjudged, and a rerun judges only it", async () => {
    expect.hasAssertions();

    const model = new ScriptedJudgeModel();
    const { assay } = serviceFor(model);

    model.omitted.add("fairer");

    const summary = await assay.assaySurvey({
      minimumOccurrences: FLOOR,
      pageSize: 1,
      surveyId,
    });

    // Four pages of one candidate and a fifth that finds none; the omitted head does not stall the rest.
    expect(summary.meaning).toMatchObject({
      pages: 5,
      passed: 3,
      pending: 4,
      unjudged: 1,
    });
    expect(Object.keys(await judged())).toStrictEqual([
      "unnew",
      "unsinge",
      "wraper",
    ]);

    model.omitted.clear();

    const rerun = await assay.assaySurvey({
      minimumOccurrences: FLOOR,
      surveyId,
    });

    expect(rerun.meaning).toMatchObject({ passed: 1, pending: 1 });
  });

  it("leaves a window short of --limit when a candidate in it goes unanswered, and does not borrow one from the next window", async () => {
    expect.hasAssertions();

    const model = new ScriptedJudgeModel();
    const { assay } = serviceFor(model);

    model.omitted.add("fairer");
    model.omitted.add("unnew");

    const summary = await assay.assaySurvey({
      limit: 3,
      minimumOccurrences: FLOOR,
      pageSize: 1,
      surveyId,
    });

    expect(summary.meaning).toMatchObject({ passed: 1, unjudged: 2 });
    expect(Object.keys(await judged())).toStrictEqual(["unsinge"]);
  });

  it("takes the candidates of the widest affixes first, and the next window starts at the offset after it", async () => {
    expect.hasAssertions();

    await rankAffixes();

    const { assay } = serviceFor(new ScriptedJudgeModel());

    await assay.assaySurvey({ limit: 2, minimumOccurrences: FLOOR, surveyId });

    // `un-` bears more words than `-er`, so its candidates go first, in form order.
    expect(Object.keys(await judged())).toStrictEqual(["unnew", "unsinge"]);

    await assay.assaySurvey({
      limit: 2,
      minimumOccurrences: FLOOR,
      offset: 2,
      surveyId,
    });

    expect(Object.keys(await judged())).toStrictEqual([
      "fairer",
      "unnew",
      "unsinge",
      "wraper",
    ]);
  });

  it("takes the window at --offset in that order, and the next offset takes the next window, with none repeated", async () => {
    expect.hasAssertions();

    await rankAffixes();

    const { assay } = serviceFor(new ScriptedJudgeModel());
    const skipped = await assay.assaySurvey({
      limit: 1,
      minimumOccurrences: FLOOR,
      offset: 2,
      surveyId,
    });

    expect(skipped.meaning).toMatchObject({ passed: 1 });
    expect(Object.keys(await judged())).toStrictEqual(["fairer"]);

    const next = await assay.assaySurvey({
      limit: 1,
      minimumOccurrences: FLOOR,
      offset: 3,
      surveyId,
    });

    expect(next.meaning).toMatchObject({ passed: 1 });
    expect(Object.keys(await judged())).toStrictEqual(["fairer", "wraper"]);
  });

  it("counts the minimum occurrences against the corpus", async () => {
    expect.hasAssertions();

    const { assay } = serviceFor(new ScriptedJudgeModel());
    const summary = await assay.assaySurvey({
      minimumOccurrences: 5,
      surveyId,
    });

    expect(summary.attestation).toMatchObject({
      assayed: 10,
      corpusOnly: 0,
      lexiconOnly: 5,
    });
    expect(summary.meaning.pending).toBe(5);
  });

  it("rejects an invalid survey and an unknown one", async () => {
    expect.hasAssertions();

    const { assay } = serviceFor(new ScriptedJudgeModel());

    await expect(assay.assaySurvey({ surveyId: "nope" })).rejects.toThrow(
      ZodError,
    );
    await expect(
      assay.assaySurvey({ surveyId: "00000000-0000-4000-8000-000000000000" }),
    ).rejects.toThrow("does not exist");
  });
});
