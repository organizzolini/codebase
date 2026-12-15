import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { DraftingModel } from "../../../../../testing/drafting-model";
import { textBlockMeaning } from "../../../../../testing/pure-services";
import {
  markReview as mark,
  seedReviewSurvey,
} from "../../../../../testing/review-survey";
import { ClusterAffixSensesModule } from "../../../cluster-affix-senses/cluster-affix-senses.module";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { MorphemizeModule } from "../../../core/modules/morphemize/morphemize.module";
import { DiscoverAffixesModule } from "../../../discover-affixes/discover-affixes.module";
import { ComposeCandidatesModule } from "../../compose-candidates.module";
import { AssayCandidatesModule } from "../assay-survey/modules/assay-candidates/assay-candidates.module";
import { AssayCandidatesService } from "../assay-survey/modules/assay-candidates/assay-candidates.service";
import { ModelVerdictsModule } from "../block-meaning/modules/model-verdicts/model-verdicts.module";
import { ModelVerdictsService } from "../block-meaning/modules/model-verdicts/model-verdicts.service";
import { DefineCoinagesModule } from "../define-coinages/define-coinages.module";
import { DefineCoinagesService } from "../define-coinages/define-coinages.service";
import { ImportReviewModule } from "../import-review/import-review.module";
import { ImportReviewService } from "../import-review/import-review.service";
import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { SurveyNotFoundError } from "./export-candidates.constants";
import { ExportCandidatesModule } from "./export-candidates.module";
import { ExportCandidatesService } from "./export-candidates.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The survivors in rank order when only the assays have run. */
const SURVIVORS = ["unnew", "unsinge", "fairer", "kinder", "wraper"];

/** The text of a two-candidate export of the fixture survey. */
const goldenText = (survey: string, unnew: string, unsinge: string): string =>
  [
    "# Candidate review (sempientor-review 1)",
    "",
    `- Survey: ${survey}`,
    "- Exported: 2 of 5 surviving candidates, from rank 1",
    "",
    "Set each Decision to approved, rejected or pending, and write a Definition",
    "for each approved candidate. Change nothing else. When the file is read back:",
    "- A section is identified by its Candidate id, never by its rank.",
    "- The first Candidate, Decision and Definition line of a section counts.",
    "- A Decision is read without regard to case or surrounding spaces.",
    "- A Definition runs to the next heading, so none of its lines may start with",
    "  two number signs and a space; such a section is rejected.",
    "- Keep Candidate and Decision above the Definition; one below it rejects the section.",
    "- Lines of evidence are ignored. Windows line endings and trailing spaces are fine.",
    "",
    "## 1. unnew",
    "",
    `- Candidate: ${unnew}`,
    "- Parts:",
    "  - un (prefix): not",
    "  - new (root)",
    "- Form assay: passed",
    "- Attestation assay: passed",
    "- Attestation source: none",
    "- Occupancies: 0",
    "- Support: 7",
    "- Meaning verdict: passed (judge 1, 2026-12-01T10:00:00.000Z)",
    "- Decision: pending",
    "- Definition:",
    "",
    "## 2. unsinge",
    "",
    `- Candidate: ${unsinge}`,
    "- Parts:",
    "  - un (prefix): not",
    "  - singe (root)",
    "- Form assay: passed",
    "- Attestation assay: passed",
    "- Attestation source: none",
    "- Occupancies: 0",
    "- Support: 7",
    "- Meaning verdict: none",
    "- Decision: pending",
    "- Definition:",
    "",
  ].join("\n");

/** A definition a person might write for a coinage. */
const DEFINITION = "Not new in the way that matters.";

describe(ExportCandidatesService, () => {
  let assays: AssayCandidatesService;
  let database: DatabaseTestingModule;
  let service: ExportCandidatesService;
  let surveyId: string;

  /** The id of the candidate spelled `form`. */
  async function idOf(form: string): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = $1",
      [form],
    );

    return row?.id ?? "";
  }

  /** The forms of a batch, in rank order. */
  async function ranked(
    input: {
      includeDecided?: boolean;
      includePending?: boolean;
      limit?: number;
      offset?: number;
    } = {},
  ): Promise<string[]> {
    const { candidates } = await service.exportCandidates({
      surveyId,
      ...input,
    });

    return candidates.map(({ form }) => form);
  }

  /** Records a meaning verdict for `form` from a model version. */
  async function judge(
    form: string,
    verdict: "failed" | "passed",
    modelVersion = "1",
  ): Promise<void> {
    await database.module.get(ModelVerdictsService).recordVerdicts({
      assay: "meaning",
      judgments: [
        {
          candidateId: await idOf(form),
          input: `Does ${form} carry its meaning?`,
          verdict,
        },
      ],
      model: "judge",
      modelVersion,
    });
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
        DefineCoinagesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ExportCandidatesService);
    assays = database.module.get(AssayCandidatesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    surveyId = await seedReviewSurvey(database);
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("exports the survivors of both assays and no candidate a word occupies", async () => {
    expect.hasAssertions();

    const { exported, total } = await service.exportCandidates({ surveyId });

    await expect(ranked()).resolves.toStrictEqual(SURVIVORS);
    expect([exported, total]).toStrictEqual([5, 5]);
  });

  it("excludes a candidate that failed attestation or whose latest meaning verdict failed", async () => {
    expect.hasAssertions();

    await assays.recordVerdicts({
      assay: "attestation",
      verdicts: [{ candidateId: await idOf("kinder"), verdict: "failed" }],
    });
    await judge("unsinge", "failed");

    await expect(ranked()).resolves.toStrictEqual([
      "unnew",
      "fairer",
      "wraper",
    ]);

    await judge("unsinge", "passed", "2");

    await expect(ranked()).resolves.toStrictEqual([
      "unsinge",
      "unnew",
      "fairer",
      "wraper",
    ]);
  });

  it("excludes a candidate that is already a coinage", async () => {
    expect.hasAssertions();

    await database.module.get(RecordCoinagesService).recordCoinage({
      candidateId: await idOf("unnew"),
      definition: DEFINITION,
    });

    await expect(ranked()).resolves.toStrictEqual(
      SURVIVORS.filter((form) => form !== "unnew"),
    );
  });

  it("excludes a candidate with a recorded decision, approved or rejected", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `insert into review_decisions (candidate_id, decision) values ($1, 'rejected'), ($2, 'approved')`,
      [await idOf("unnew"), await idOf("kinder")],
    );

    await expect(ranked()).resolves.toStrictEqual([
      "unsinge",
      "fairer",
      "wraper",
    ]);

    const { exported, total } = await service.exportCandidates({ surveyId });

    expect([exported, total]).toStrictEqual([3, 3]);
  });

  it("ranks the model's approval first and a later-attested occupant last", async () => {
    expect.hasAssertions();

    await judge("wraper", "passed");
    await database.dataSource.query(
      `insert into occupancies (candidate_id, word_id)
       select $1, id from words where lemma = 'fair' limit 1`,
      [await idOf("unsinge")],
    );

    await expect(ranked()).resolves.toStrictEqual([
      "wraper",
      "unnew",
      "fairer",
      "kinder",
      "unsinge",
    ]);
  });

  it("takes a limited batch and pages through the rest without repeating", async () => {
    expect.hasAssertions();

    const first = await service.exportCandidates({ limit: 2, surveyId });

    expect(first.exported).toBe(2);
    expect(first.total).toBe(5);

    await expect(ranked({ limit: 2, offset: 2 })).resolves.toStrictEqual(
      SURVIVORS.slice(2, 4),
    );
    await expect(ranked({ limit: 2, offset: 4 })).resolves.toStrictEqual(
      SURVIVORS.slice(4),
    );
  });

  it("reports the survivors when the offset is past the end", async () => {
    expect.hasAssertions();

    const result = await service.exportCandidates({ offset: 100, surveyId });

    expect([result.exported, result.total]).toStrictEqual([0, 5]);
    expect(result.text).toContain(
      "- Exported: none, rank 101 is past the 5 surviving candidates",
    );
  });

  it("ranks by most support before form", async () => {
    expect.hasAssertions();

    const { candidates } = await service.exportCandidates({ surveyId });
    const [first, second] = candidates;

    expect(first?.form).toBe("unnew");
    expect(second?.form).toBe("unsinge");
    expect(first?.support).toBeGreaterThan(
      candidates.find(({ form }) => form === "fairer")?.support ?? Infinity,
    );
  });

  it("ranks fewest parts before form when support is equal", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `delete from candidate_parts p using candidates c
        where c.id = p.candidate_id and c.form = 'wraper' and p.sense_id is null`,
    );

    const { candidates } = await service.exportCandidates({ surveyId });
    const fairer = candidates.find(({ form }) => form === "fairer");
    const wraper = candidates.find(({ form }) => form === "wraper");

    expect(wraper?.support).toBe(fairer?.support);
    expect(wraper?.parts).toHaveLength(1);
    expect(fairer?.parts).toHaveLength(2);
    expect(candidates.map(({ form }) => form)).toStrictEqual([
      "unnew",
      "unsinge",
      "wraper",
      "fairer",
      "kinder",
    ]);
  });

  it("ranks by form when support and parts are equal", async () => {
    expect.hasAssertions();

    const { candidates } = await service.exportCandidates({ surveyId });
    const [fairer, kinder, wraper] = candidates.slice(2);

    expect([fairer?.support, kinder?.support]).toStrictEqual([
      wraper?.support,
      wraper?.support,
    ]);
    expect(candidates.slice(2).map(({ form }) => form)).toStrictEqual([
      "fairer",
      "kinder",
      "wraper",
    ]);
  });

  it("leaves out a candidate not yet assayed unless pending is included, and ranks it after", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update candidates set attestation_verdict = null where form = 'unnew'",
    );

    await expect(ranked()).resolves.toStrictEqual(
      SURVIVORS.filter((form) => form !== "unnew"),
    );
    await expect(ranked({ includePending: true })).resolves.toStrictEqual([
      ...SURVIVORS.filter((form) => form !== "unnew"),
      "unnew",
    ]);
  });

  it("never includes a failed form even when pending is included", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update candidates set form_verdict = 'failed' where form = 'unnew'",
    );

    await expect(ranked({ includePending: true })).resolves.not.toContain(
      "unnew",
    );
  });

  it("exports the same text twice for the same database state", async () => {
    expect.hasAssertions();

    await judge("unnew", "passed");

    const first = await service.exportCandidates({ surveyId });
    const second = await service.exportCandidates({ surveyId });

    expect(second.text).toBe(first.text);
  });

  it("pins the file format with the composition, assays, verdict and occupancy of each candidate", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update morpheme_senses set definition = 'not' from affixes a where a.id = affix_id and a.form = 'un' and position = 0",
    );
    await judge("unnew", "passed");
    await database.dataSource.query(
      "update model_verdicts set created_at = '2026-12-01T10:00:00.000Z'",
    );

    const { text } = await service.exportCandidates({ limit: 2, surveyId });

    expect(text).toBe(
      goldenText(surveyId, await idOf("unnew"), await idOf("unsinge")),
    );
  });

  it("exports a header alone for a survey with no survivors", async () => {
    expect.hasAssertions();

    const [empty] = await database.dataSource.query<{ id: string }[]>(
      "insert into surveys (kind, parameters) values ('morphological', '{\"empty\": true}') returning id",
    );
    const result = await service.exportCandidates({
      surveyId: empty?.id ?? "",
    });

    expect([result.exported, result.total]).toStrictEqual([0, 0]);
    expect(result.text).not.toContain("## ");
  });

  it("lists decided candidates prefilled only on request, so a machine draft can be corrected and re-imported", async () => {
    expect.hasAssertions();

    const importer = database.module.get(ImportReviewService);
    const marked = (text: string, form: string, definition: string): string =>
      mark(text, form, "approved", definition);
    const model = new DraftingModel();
    const defined = new DefineCoinagesService(
      database.dataSource,
      database.module.get(RecordCoinagesService),
      model,
      textBlockMeaning(model),
    );
    const { text: first } = await service.exportCandidates({ surveyId });

    await importer.importReview({
      text: mark(mark(first, "unnew", "approved"), "kinder", "rejected"),
    });
    await defined.defineCoinages({ surveyId });

    await expect(ranked()).resolves.toStrictEqual([
      "unsinge",
      "fairer",
      "wraper",
    ]);
    await expect(ranked({ includeDecided: true })).resolves.toStrictEqual(
      SURVIVORS,
    );

    const { text } = await service.exportCandidates({
      includeDecided: true,
      surveyId,
    });

    expect(text).toContain(
      "- Decision: approved\n- Definition: Describes what unnew would be.\n",
    );
    expect(text).toContain("- Decision: rejected\n- Definition:\n");

    const edited = marked(text, "unnew", "Not new, and proud of it.");
    const summary = await importer.importReview({ text: edited });

    expect(summary).toMatchObject({
      changed: true,
      coinages: { recorded: 0, revised: 1 },
      errors: [],
    });
    await expect(
      database.dataSource.query(
        `select k.definition as coinage, d.definition as decision
           from coinages k join review_decisions d using (candidate_id)`,
      ),
    ).resolves.toStrictEqual([
      {
        coinage: "Not new, and proud of it.",
        decision: "Not new, and proud of it.",
      },
    ]);
    await expect(
      importer.importReview({ text: edited }),
    ).resolves.toMatchObject({ changed: false, errors: [] });
  });

  it("re-imports an unedited decided export unchanged, a rejected row and a multi-line definition included", async () => {
    expect.hasAssertions();

    const importer = database.module.get(ImportReviewService);
    const { text: first } = await service.exportCandidates({ surveyId });
    const definition = "Line one.\nLine two.";

    await importer.importReview({
      text: mark(
        mark(first, "unnew", "approved", definition),
        "kinder",
        "rejected",
      ),
    });

    const { text } = await service.exportCandidates({
      includeDecided: true,
      surveyId,
    });
    const summary = await importer.importReview({ text });

    expect(summary).toMatchObject({ changed: false, errors: [] });
    await expect(
      database.dataSource.query("select definition from coinages"),
    ).resolves.toStrictEqual([{ definition }]);
  });

  it("refuses an unknown survey and an invalid batch", async () => {
    expect.hasAssertions();

    await expect(
      service.exportCandidates({
        surveyId: "00000000-0000-7000-8000-000000000000",
      }),
    ).rejects.toThrow(SurveyNotFoundError);
    await expect(
      service.exportCandidates({ limit: 0, surveyId }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.exportCandidates({ limit: 1001, surveyId }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.exportCandidates({ surveyId: "not-a-uuid" }),
    ).rejects.toThrow(ZodError);
  });
});
