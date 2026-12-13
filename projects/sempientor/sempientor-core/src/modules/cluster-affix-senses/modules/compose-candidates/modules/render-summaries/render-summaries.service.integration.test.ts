import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { removeLineFiles } from "../../../../../../../testing/line-files";
import {
  judgePassed,
  markReview as mark,
  seedReviewSurvey,
} from "../../../../../../../testing/review-survey";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { DiscoverAffixesModule } from "../../../../../morphemize/modules/discover-affixes/discover-affixes.module";
import { MorphemizeModule } from "../../../../../morphemize/morphemize.module";
import { ClusterAffixSensesModule } from "../../../../cluster-affix-senses.module";
import { ComposeCandidatesModule } from "../../compose-candidates.module";
import { ComposeCandidatesService } from "../../compose-candidates.service";
import { AssayCandidatesModule } from "../assay-candidates/assay-candidates.module";
import { ModelVerdictsModule } from "../assay-candidates/modules/model-verdicts/model-verdicts.module";
import { ModelVerdictsService } from "../assay-candidates/modules/model-verdicts/model-verdicts.service";
import { ExportCandidatesModule } from "../export-candidates/export-candidates.module";
import { ExportCandidatesService } from "../export-candidates/export-candidates.service";
import { ImportReviewModule } from "../import-review/import-review.module";
import { ImportReviewService } from "../import-review/import-review.service";
import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { RenderSummariesModule } from "./render-summaries.module";
import { RenderSummariesService } from "./render-summaries.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe(RenderSummariesService, () => {
  let database: DatabaseTestingModule;
  let service: RenderSummariesService;
  let surveyId: string;

  /** Adds a survey of the parameters with a candidate for each form and verdicts, as a survey of that shape would be left. */
  async function insertSurvey(
    parameters: Record<string, unknown>,
    candidates: readonly {
      attestation?: string;
      form: string;
      verdict?: string;
    }[] = [],
  ): Promise<string> {
    const [survey] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', $1::jsonb) returning id`,
      [JSON.stringify(parameters)],
    );

    for (const { attestation, form, verdict } of candidates) {
      await database.dataSource.query(
        `insert into candidates (survey_id, form, form_verdict, attestation_verdict)
         values ($1, $2, $3::assay_verdict, $4::assay_verdict)`,
        [survey?.id, form, verdict ?? null, attestation ?? null],
      );
    }

    return survey?.id ?? "";
  }

  /** The text of the summary file whose label starts with `label` and whose text contains `part`. */
  async function summary(label: string, part: string): Promise<string> {
    const { files } = await service.renderSummaries();
    const found = files.find(
      ({ name, text }) => name.startsWith(`${label}-`) && text.includes(part),
    );

    return found?.text ?? "";
  }

  /** The forms of the seeded survey's candidates that passed both deterministic assays, in order. */
  async function survivors(): Promise<string[]> {
    const rows = await database.dataSource.query<{ form: string }[]>(
      `select form from candidates where survey_id = $1 and form_verdict = 'passed' and attestation_verdict = 'passed' order by form`,
      [surveyId],
    );

    return rows.map(({ form }) => form);
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        IngestionModule,
        MorphemizeModule,
        DiscoverAffixesModule,
        ClusterAffixSensesModule,
        ComposeCandidatesModule,
        AssayCandidatesModule,
        ModelVerdictsModule,
        RecordCoinagesModule,
        ExportCandidatesModule,
        ImportReviewModule,
        RenderSummariesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(RenderSummariesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    surveyId = await seedReviewSurvey(database);
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  /** Records a failing meaning verdict from a model for the candidate spelled `form`. */
  async function judgeFailed(form: string): Promise<void> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = $1 and survey_id = $2",
      [form, surveyId],
    );

    await database.module.get(ModelVerdictsService).recordVerdicts({
      assay: "meaning",
      judgments: [
        {
          candidateId: row?.id ?? "",
          input: `Does ${form} carry its meaning?`,
          verdict: "failed",
        },
      ],
      model: "judge",
      modelVersion: "1",
    });
  }

  /** Marks up the survey's export with a decision per form and imports it. */
  async function decide(
    decisions: Record<string, readonly [string, string?]>,
  ): Promise<void> {
    const { text } = await database.module
      .get(ExportCandidatesService)
      .exportCandidates({ surveyId });
    let marked = text;

    for (const [form, [decision, definition]] of Object.entries(decisions)) {
      marked = mark(marked, form, decision, definition);
    }

    await database.module
      .get(ImportReviewService)
      .importReview({ text: marked });
  }

  it("says the meaning assay has not run when form blocking and attestation have", async () => {
    expect.hasAssertions();

    const text = await summary("morphological", "language: en");

    expect(text).toContain("- Status: Partly assayed");
    expect(text).toContain("- Generated: 10 candidates");
    expect(text).toContain("- Occupied by an attested word: 5 candidates");
    expect(text).toContain("- Form blocking: 5 passed, 5 failed.");
    expect(text).toContain("- Attestation: 5 passed, 0 failed, 5 not yet run.");
    expect(text).toContain(
      "- Meaning blocking: Not run: none of the 5 has been judged.",
    );
    expect(text).toContain("- Survived all three assays: 0");
  });

  it("separates a survey no assay has touched from one every assay has failed", async () => {
    expect.hasAssertions();

    await database.module
      .get(ComposeCandidatesService)
      .composeCandidates({ maximumCandidatesPerSense: 49_999 });
    await insertSurvey({ language: "xx" }, [
      { attestation: "failed", form: "aaa", verdict: "failed" },
      { attestation: "failed", form: "bbb", verdict: "failed" },
      { attestation: "failed", form: "ccc", verdict: "failed" },
    ]);

    const never = await summary("morphological", "49999");
    const failed = await summary("morphological", "language: xx");

    expect(never).toContain("- Status: Not assayed");
    expect(never).toContain(
      "- Form blocking: Not run: none of the 10 has been judged.",
    );
    expect(never).toContain(
      "- Meaning blocking: Waiting on form blocking and attestation.",
    );
    expect(failed).toContain(
      "- Meaning blocking: Nothing to judge: no candidate has passed both form blocking and attestation.",
    );
    expect(failed).toContain("- Status: Assayed");
    expect(failed).toContain("- Form blocking: All 3 failed.");
    expect(failed).toContain("- Attestation: All 3 failed.");
    expect(failed).toContain("- Survived all three assays: 0");
    expect(failed).not.toContain("Not run");
  });

  it("says a survey that generated nothing found no candidates", async () => {
    expect.hasAssertions();

    await insertSurvey({ language: "zz" });

    const text = await summary("morphological", "language: zz");

    expect(text).toContain("- Status: Found no candidates.");
    expect(text).toContain("Found no candidates: the survey generated none");
    expect(text).toContain(
      "Nothing to assay: the survey generated no candidates.",
    );
    expect(text).not.toContain("Not run");
    expect(text).not.toContain("- Generated:");
  });

  it("counts a partly judged meaning assay and the survivors it leaves", async () => {
    expect.hasAssertions();

    const forms = await survivors();

    await judgePassed(database, forms[0] ?? "");
    await judgePassed(database, forms[1] ?? "");
    await judgePassed(database, forms[2] ?? "");
    await judgeFailed(forms[3] ?? "");

    const text = await summary("morphological", "language: en");

    expect(text).toContain(
      "- Meaning blocking: 3 passed, 1 failed, 1 not yet run.",
    );
    expect(text).toContain("- Survived all three assays: 3");
    expect(text).toContain(
      "- Passed form blocking and attestation, awaiting meaning blocking: 1",
    );
    expect(text).toContain("- Survivors awaiting review: 3");
  });

  it("counts decisions and coinages, and a coinage with no decision as approved", async () => {
    expect.hasAssertions();

    const forms = await survivors();

    for (const form of forms) {
      await judgePassed(database, form);
    }

    await decide({
      [forms[0] ?? ""]: ["approved", "A word."],
      [forms[1] ?? ""]: ["approved", "Another word."],
      [forms[2] ?? ""]: ["rejected"],
    });

    const before = await summary("morphological", "language: en");
    const [pending] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = $1 and survey_id = $2",
      [forms[3], surveyId],
    );

    await database.module.get(RecordCoinagesService).recordCoinage({
      candidateId: pending?.id ?? "",
      definition: "Recorded directly.",
    });

    const after = await summary("morphological", "language: en");

    expect(before).toContain("- Survivors awaiting review: 2");
    expect(before).toContain(
      "- Approved: 2\n- Rejected: 1\n- Coinages recorded: 2",
    );
    expect(after).toContain("- Survivors awaiting review: 1");
    expect(after).toContain(
      "- Approved: 3\n- Rejected: 1\n- Coinages recorded: 3",
    );
  });

  it("agrees with the export on the survivors and the undecided", async () => {
    expect.hasAssertions();

    const forms = await survivors();

    for (const form of forms) {
      await judgePassed(database, form);
    }

    await decide({ [forms[0] ?? ""]: ["approved", "A word."] });

    const exporter = database.module.get(ExportCandidatesService);
    const all = await exporter.exportCandidates({
      includeDecided: true,
      surveyId,
    });
    const undecided = await exporter.exportCandidates({ surveyId });
    const text = await summary("morphological", "language: en");

    expect(text).toContain(`- Survived all three assays: ${all.total}`);
    expect(text).toContain(`- Survivors awaiting review: ${undecided.total}`);
    expect(all.total).toBe(forms.length);
    expect(undecided.total).toBe(forms.length - 1);
  });

  it("shows each survey's parameters in the index so surveys differ there", async () => {
    expect.hasAssertions();

    await insertSurvey({ language: "zz", maximumDepth: 2 });

    const { files } = await service.renderSummaries();

    expect(files[0]?.text).toContain(
      "(language: en, maximumCandidatesPerSense: 50000, maximumDepth: 1, minimumProductivity: 1)",
    );
    expect(files[0]?.text).toContain("(language: zz, maximumDepth: 2)");
  });

  it("summarizes a phonotactic survey by its marker and says assays do not apply", async () => {
    expect.hasAssertions();

    const phonotactic = await insertSurvey(
      { limit: 5, survey: "phonotactic" },
      [{ form: "blat" }, { form: "crisp" }],
    );

    await database.dataSource.query(
      `insert into occupancies (candidate_id, word_id)
       select c.id, (select id from words limit 1) from candidates c
        where c.survey_id = $1 and c.form = 'blat'`,
      [phonotactic],
    );

    const { files } = await service.renderSummaries();
    const file = files.find(({ name }) => name.startsWith("phonotactic-"));

    expect(file?.text).toContain("# Phonotactic survey");
    expect(file?.text).toContain("- Kind: morphological");
    expect(file?.text).toContain("- survey: phonotactic");
    expect(file?.text).toContain("- Status: Assays do not apply.");
    expect(file?.text).toContain("- Generated: 2 candidates");
    expect(file?.text).toContain("- Occupied by an attested word: 1 candidate");
    expect(file?.text).toContain("Assays do not apply: a phonotactic survey");
    expect(file?.text).not.toContain("Not run");
  });

  it("renders the same bytes again, and after the database is rebuilt", async () => {
    expect.hasAssertions();

    await insertSurvey({ language: "zz" });

    const first = await service.renderSummaries();
    const second = await service.renderSummaries();

    expect(second).toStrictEqual(first);

    await database.dataSource.query("truncate table surveys cascade");
    await seedReviewSurvey(database);
    await insertSurvey({ language: "zz" });

    await expect(service.renderSummaries()).resolves.toStrictEqual(first);

    const text = first.files.map(({ text: file }) => file).join("\n");

    expect(text).not.toMatch(/\d{4}-\d{2}-\d{2}/u);
    expect(text).not.toMatch(/[\da-f]{8}-[\da-f]{4}-/u);
  });

  it("orders the index by kind and parameters, whenever the surveys were made", async () => {
    expect.hasAssertions();

    await insertSurvey({ language: "zz" });
    await insertSurvey({ language: "aa" });
    await insertSurvey({ survey: "phonotactic" });

    const { count, files } = await service.renderSummaries();
    const links = (files[0]?.text ?? "")
      .split("\n")
      .filter((line) => line.startsWith("- ["))
      .map((line) => /\((.*)\.md\)/u.exec(line)?.[1]);

    expect(count).toBe(4);
    expect(links).toStrictEqual(
      files.slice(1).map(({ name }) => name.slice(0, -3)),
    );
    expect(
      files
        .slice(1)
        .map(
          ({ text }) => /- language: (\w+)|- survey: (\w+)/u.exec(text)?.[0],
        ),
    ).toStrictEqual([
      "- language: aa",
      "- language: en",
      "- language: zz",
      "- survey: phonotactic",
    ]);
  });

  it("escapes Markdown in a parameter", async () => {
    expect.hasAssertions();

    await insertSurvey({ form: "# *x* <b>|[l](u)" });

    const text = await summary("morphological", "form");

    expect(text).toContain(String.raw`- form: \# \*x\* \<b\>\|\[l\](u)`);
  });

  it("says the index has no surveys when none is recorded", async () => {
    expect.hasAssertions();

    await database.dataSource.query("truncate table surveys cascade");

    const { count, files } = await service.renderSummaries();

    expect(count).toBe(0);
    expect(files).toHaveLength(1);
    expect(files[0]?.text).toContain("No surveys have been recorded yet.");
  });
});
