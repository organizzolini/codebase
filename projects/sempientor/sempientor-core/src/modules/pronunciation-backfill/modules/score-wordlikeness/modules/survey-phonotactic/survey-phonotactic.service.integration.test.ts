import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { createMock } from "@golevelup/ts-vitest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../../../testing/line-files";
import { AssaySurveyService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/assay-candidates/modules/assay-survey/assay-survey.service";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../ingestion/ingestion.service";
import { PronunciationBackfillModule } from "../../../../pronunciation-backfill.module";
import { PronunciationBackfillService } from "../../../../pronunciation-backfill.service";
import { LearnPhonotacticsModule } from "../../../learn-phonotactics/learn-phonotactics.module";
import { LearnPhonotacticsService } from "../../../learn-phonotactics/learn-phonotactics.service";
import { parseTranscription } from "../../../learn-phonotactics/learn-phonotactics.utilities";
import { ScoreWordlikenessModule } from "../../score-wordlikeness.module";
import { ScoreWordlikenessService } from "../../score-wordlikeness.service";
import { scoreTranscription } from "../../score-wordlikeness.utilities";

import { SurveyPhonotacticModule } from "./survey-phonotactic.module";
import { SurveyPhonotacticService } from "./survey-phonotactic.service";

import type { BlockMeaningService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/assay-candidates/modules/block-meaning/block-meaning.service";
import type { GraphRunsService } from "../../../../../graph-runs/graph-runs.service";
import type { Model } from "../../../../../model/model.types";
import type {
  SurveyPhonotacticInput,
  SurveyPhonotacticSummary,
} from "./survey-phonotactic.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon and CMU dictionary fixtures. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures",
);

/** The fixtures are tiny, so every row the corpus shows counts. */
const SHOWN = { minimumCount: 1 };

/** Every default, spelled out, in an order unlike the schema's. */
const DEFAULTS = {
  limit: 10_000,
  maximumCoda: 3,
  maximumNucleus: 2,
  maximumOnset: 3,
  minimumCount: 1,
};

describe(SurveyPhonotacticService, () => {
  let database: DatabaseTestingModule;
  let survey: SurveyPhonotacticService;

  /** A stream of a fixture file's lines. */
  async function streamOf(file: string): Promise<Readable> {
    const text = await readFile(path.join(FIXTURES, file), "utf8");

    return Readable.from(
      text
        .split("\n")
        .filter(Boolean)
        .map((line) => `${line}\n`),
    );
  }

  /** Runs the survey over the learned fixtures. */
  async function run(
    input: SurveyPhonotacticInput = SHOWN,
  ): Promise<SurveyPhonotacticSummary> {
    return survey.surveyPhonotactic(input);
  }

  /** The forms of a survey's gap rows, each with the word pronounced as it, or null. */
  async function gapsOf(surveyId: string): Promise<Map<string, null | string>> {
    const rows = await database.dataSource.query<
      { form: string; wordId: null | string }[]
    >(
      `select form, word_id as "wordId" from phonotactic_gaps where survey_id = $1`,
      [surveyId],
    );

    return new Map(rows.map(({ form, wordId }) => [form, wordId]));
  }

  /** How many rows a table holds. */
  async function count(table: string): Promise<number> {
    const [row] = await database.dataSource.query<{ count: number }[]>(
      `select count(*)::int as count from ${table}`,
    );

    return row?.count ?? -1;
  }

  /** Ingests the fixtures and learns their phonotactics. */
  async function learnFixtures(): Promise<void> {
    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(await streamOf("english-lexicon.jsonl"), "jsonl"),
      );
    await database.module
      .get(PronunciationBackfillService)
      .backfillFile(
        await writeStreamFile(
          await streamOf("pronunciation-dictionary.dict"),
          "dict",
        ),
      );
    await database.module.get(LearnPhonotacticsService).learnPhonotactics();
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        IngestionModule,
        LearnPhonotacticsModule,
        PronunciationBackfillModule,
        ScoreWordlikenessModule,
        SurveyPhonotacticModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    survey = database.module.get(SurveyPhonotacticService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      `truncate table ingestion_checkpoints, pronunciations, senses, words,
         phonotactic_segments, phonotactic_biphones, surveys cascade`,
    );
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("fails before anything is learned", async () => {
    expect.hasAssertions();

    await expect(run()).rejects.toThrow(/run the learn-phonotactics command/u);
    await expect(count("surveys")).resolves.toBe(0);
  });

  it("rejects bounds out of range", async () => {
    expect.hasAssertions();

    await expect(run({ limit: 0 })).rejects.toThrow(ZodError);
    await expect(run({ maximumNucleus: 0 })).rejects.toThrow(ZodError);
  });

  it("records an attested monosyllable as a gap row linked to its word and never as a gap", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const summary = await run();
    const found = await gapsOf(summary.surveyId);
    const lemmas = await database.dataSource.query<{ lemma: string }[]>(
      `select distinct w.lemma
         from phonotactic_gaps g
         join words w on w.id = g.word_id
        where g.survey_id = $1 and g.form = '/kæt/'`,
      [summary.surveyId],
    );

    // The stressed /ˈkæt/ of cat and the unstressed form are one sequence.
    expect(found.get("/kæt/")).toStrictEqual(expect.any(String));
    expect(lemmas).toStrictEqual([{ lemma: "cat" }]);
    expect(summary.gaps.map(({ form }) => form)).not.toContain("/kæt/");
    expect(summary.candidatesOccupied).toBe(summary.sequencesAttested);
    expect(summary.sequencesAttested).toBeGreaterThan(0);
  });

  it("writes only gap rows, never candidates, occupancies or coinage readings", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const summary = await run();

    await expect(count("phonotactic_gaps")).resolves.toBe(
      summary.sequencesEnumerated,
    );
    await expect(count("candidates")).resolves.toBe(0);
    await expect(count("occupancies")).resolves.toBe(0);
    await expect(count("coinage_readings")).resolves.toBe(0);
    await expect(count("coinage_reading_parts")).resolves.toBe(0);
  });

  it("records a legal sequence no word uses as a gap with its score", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const summary = await run();
    const found = await gapsOf(summary.surveyId);
    const model = await database.module
      .get(ScoreWordlikenessService)
      .loadModel();
    const gap = summary.gaps.find(({ form }) => form === "/pæt/");

    expect(gap).toBeDefined();
    expect(found.has("/pæt/")).toBe(true);
    expect(found.get("/pæt/")).toBeNull();
    expect(gap?.score).toBe(scoreTranscription(model, "/pæt/").score);
    expect(gap?.unseen).toBe(0);
    expect(summary.candidatesGap).toBe(summary.gaps.length);
    expect(summary.sequencesUnattested).toBe(summary.gaps.length);
    expect(summary.sequencesEnumerated).toBe(
      summary.sequencesAttested + summary.sequencesUnattested,
    );
    expect(summary.truncated).toBe(false);
    // Every enumerated sequence is one distinct gap row.
    await expect(count("phonotactic_gaps")).resolves.toBe(
      summary.sequencesEnumerated,
    );
  });

  it("counts the English transcriptions the parser rejects, optional-segment ones included", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const rows = await database.dataSource.query<{ ipa: string }[]>(
      `select distinct p.ipa
         from pronunciations p join words w on w.id = p.word_id
        where w.language = 'en' and p.ipa like '/%/'`,
    );
    const expected = rows.filter(
      ({ ipa }) => parseTranscription(ipa) === undefined,
    );
    const summary = await run();

    expect(expected.map(({ ipa }) => ipa)).toContain("/ˈɹæv(ɪ)n/");
    expect(summary.occupantsSkipped).toBe(expected.length);
  });

  it("ranks the recorded gaps by score, ties by form", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const { gaps } = await run();
    const ordered = gaps.toSorted(
      (a, b) =>
        b.score - a.score || (a.form < b.form ? -1 : a.form > b.form ? 1 : 0),
    );

    expect(gaps).toStrictEqual(ordered);
    expect(gaps[0]?.form).toBe("/swʌst/");
    expect(gaps.every(({ score }) => score > 0 && score <= 1)).toBe(true);
  });

  it("keeps only the highest scoring gaps under the cap and all the occupied ones", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const all = await run();

    await database.dataSource.query("truncate table surveys cascade");

    const capped = await run({ ...SHOWN, limit: 5 });

    expect(capped.gaps).toStrictEqual(all.gaps.slice(0, 5));
    expect(capped.truncated).toBe(true);
    expect(capped.sequencesUnattested).toBe(all.sequencesUnattested);
    expect(capped.candidatesGap).toBe(5);
    expect(capped.candidatesOccupied).toBe(all.candidatesOccupied);
    await expect(count("phonotactic_gaps")).resolves.toBe(
      5 + all.candidatesOccupied,
    );
  });

  it("reruns under the same parameters to the same survey and adds nothing", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const first = await run();
    const again = await run();

    expect(again.surveyId).toBe(first.surveyId);
    expect(again.candidatesCreated).toBe(0);
    expect(again.candidatesExisting).toBe(first.candidatesCreated);
    expect(again.gaps).toStrictEqual(first.gaps);
    expect(again.candidatesGap).toBe(first.candidatesGap);
    expect(again.candidatesOccupied).toBe(first.candidatesOccupied);
    await expect(count("surveys")).resolves.toBe(1);
    await expect(count("phonotactic_gaps")).resolves.toBe(
      first.candidatesCreated,
    );
  });

  it("relinks a recorded gap to a word added since the last run, and the stored counts match the summary", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const first = await run();

    const before = await gapsOf(first.surveyId);

    expect(first.candidatesGap).toBeGreaterThan(0);
    expect(before.get("/pæt/")).toBeNull();

    // A new word pronounced as the recorded gap /pæt/ joins the lexicon.
    await database.dataSource.query(
      `with added as (
         insert into words (language, lemma, part_of_speech)
         values ('en', 'pat', 'noun') returning id)
       insert into pronunciations (word_id, source, ipa)
       select id, 'lexicon', '/pæt/' from added`,
    );

    const again = await run();
    const found = await gapsOf(again.surveyId);
    const [stored] = await database.dataSource.query<
      { gap: number; occupied: number }[]
    >(
      `select count(*) filter (where word_id is null)::int as gap,
              count(*) filter (where word_id is not null)::int as occupied
         from phonotactic_gaps where survey_id = $1`,
      [again.surveyId],
    );

    expect(again.surveyId).toBe(first.surveyId);
    expect(found.get("/pæt/")).toStrictEqual(expect.any(String));
    expect(again.gaps.map(({ form }) => form)).not.toContain("/pæt/");
    expect(again.candidatesGap).toBe(first.candidatesGap - 1);
    expect(again.candidatesOccupied).toBe(first.candidatesOccupied + 1);
    expect(stored).toStrictEqual({
      gap: again.candidatesGap,
      occupied: again.candidatesOccupied,
    });
    expect(again.candidatesCreated).toBe(0);
  });

  it("keeps only the latest run's rows: a form that leaves the inventory is pruned, and the counts agree", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const first = await run();

    const before = await gapsOf(first.surveyId);

    expect(before.has("/pæt/")).toBe(true);

    // Without the æ-t pair the inventory no longer allows /pæt/, so the run no longer writes it.
    await database.dataSource.query(
      "delete from phonotactic_biphones where preceding = 'æ' and following = 't'",
    );

    const again = await run();
    const stored = await gapsOf(again.surveyId);
    const [counted] = await database.dataSource.query<
      { gap: number; occupied: number }[]
    >(
      `select count(*) filter (where word_id is null)::int as gap,
              count(*) filter (where word_id is not null)::int as occupied
         from phonotactic_gaps where survey_id = $1`,
      [again.surveyId],
    );
    const storedGaps = await database.dataSource.query<{ form: string }[]>(
      `select form from phonotactic_gaps
        where survey_id = $1 and word_id is null order by form`,
      [again.surveyId],
    );

    expect(again.sequencesEnumerated).toBeLessThan(first.sequencesEnumerated);
    expect(again.surveyId).toBe(first.surveyId);
    expect(stored.has("/pæt/")).toBe(false);
    expect(counted).toStrictEqual({
      gap: again.candidatesGap,
      occupied: again.candidatesOccupied,
    });
    expect(storedGaps.map(({ form }) => form)).toStrictEqual(
      again.gaps.map(({ form }) => form).toSorted(),
    );
    expect(again.candidatesGap).toBe(again.gaps.length);
  });

  it("canonicalizes the parameters, so spelling out the defaults finds the same survey", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const first = await run(SHOWN);
    const spelled = await run(DEFAULTS);
    const [stored] = await database.dataSource.query<
      { kind: string; parameters: Record<string, unknown> }[]
    >("select kind::text as kind, parameters from surveys");

    expect(spelled.surveyId).toBe(first.surveyId);
    await expect(count("surveys")).resolves.toBe(1);
    expect(stored?.parameters).toStrictEqual({
      limit: 10_000,
      maximumCoda: 3,
      maximumNucleus: 2,
      maximumOnset: 3,
      minimumCount: 1,
      survey: "phonotactic",
    });

    // The cap is a parameter too: a different limit is a different survey.
    const capped = await run({ ...SHOWN, limit: 5 });

    expect(capped.surveyId).not.toBe(first.surveyId);

    const narrower = await run({ ...SHOWN, maximumCoda: 2 });

    expect(narrower.surveyId).not.toBe(first.surveyId);
    await expect(count("surveys")).resolves.toBe(3);
  });

  it("holds each slot to its bound", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const bare = await run({
      ...SHOWN,
      maximumCoda: 0,
      maximumNucleus: 1,
      maximumOnset: 0,
    });

    // Only a lone vowel or syllabic consonant both starts and ends a syllable in the fixtures' statistics.
    expect(bare.gaps.map(({ form }) => form).toSorted()).toStrictEqual(
      ["/n̩/", "/æ/", "/ɑ/", "/ə/", "/ɔ/", "/ɔː/", "/ɪ/"].toSorted(),
    );
    expect(bare.sequencesAttested).toBe(0);

    const rare = await run({ minimumCount: 1_000 });

    expect(rare.sequencesEnumerated).toBe(0);
    expect(rare.candidatesCreated).toBe(0);
  });

  it("leaves every sequence a gap when no pronunciation remains", async () => {
    expect.hasAssertions();

    await learnFixtures();
    await database.dataSource.query("truncate table pronunciations");

    const summary = await run();

    expect(summary.sequencesAttested).toBe(0);
    expect(summary.candidatesOccupied).toBe(0);
    expect(summary.candidatesGap).toBeGreaterThan(0);
  });

  it("is rejected by the assay command's service, which judges spellings", async () => {
    expect.hasAssertions();

    await learnFixtures();

    const { surveyId } = await run();
    const meaning = createMock<BlockMeaningService>();
    const assay = new AssaySurveyService(
      database.dataSource,
      createMock<GraphRunsService>(),
      meaning,
      createMock<Model>(),
    );

    await expect(assay.assaySurvey({ surveyId })).rejects.toThrow(
      /phonotactic survey/u,
    );
    expect(meaning.embedGlosses).not.toHaveBeenCalled();
    await expect(
      database.dataSource.query(
        "select 1 from candidates where survey_id = $1 and form_verdict is not null",
        [surveyId],
      ),
    ).resolves.toStrictEqual([]);
  });
});
