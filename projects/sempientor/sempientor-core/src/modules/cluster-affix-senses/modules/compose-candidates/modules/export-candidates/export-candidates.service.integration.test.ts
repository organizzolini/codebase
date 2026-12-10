import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { vectorLiteral } from "../../../../../embed-senses/embed-senses.utilities";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../ingestion/ingestion.service";
import { MorphemizeModule } from "../../../../../morphemize/morphemize.module";
import { MorphemizeService } from "../../../../../morphemize/morphemize.service";
import { ClusterAffixSensesModule } from "../../../../cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../../../../cluster-affix-senses.service";
import { ComposeCandidatesModule } from "../../compose-candidates.module";
import { ComposeCandidatesService } from "../../compose-candidates.service";
import { AssayCandidatesModule } from "../assay-candidates/assay-candidates.module";
import { AssayCandidatesService } from "../assay-candidates/assay-candidates.service";
import { ModelVerdictsModule } from "../assay-candidates/modules/model-verdicts/model-verdicts.module";
import { ModelVerdictsService } from "../assay-candidates/modules/model-verdicts/model-verdicts.service";
import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import { SurveyNotFoundError } from "./export-candidates.constants";
import { ExportCandidatesModule } from "./export-candidates.module";
import { ExportCandidatesService } from "./export-candidates.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/affix-sense-lexicon.jsonl",
);

/** The genuine entries of five bases: fair, kind, new, wrap and singe. */
const BASES_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/composition-lexicon.jsonl",
);

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

/** The width of the stored vectors. */
const WIDTH = 4096;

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

/** The one direction every sense points in. */
const DIRECTION = 0;

/** The vector every sense gets: one direction, varied a little by position. */
function vectorOf(variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[DIRECTION] = 1;
  vector[DIRECTION + 10] = 0.05 * variation;

  return vector;
}

describe(ExportCandidatesService, () => {
  let assays: AssayCandidatesService;
  let baseLines: string[];
  let database: DatabaseTestingModule;
  let service: ExportCandidatesService;
  let surveyId: string;
  let wordLines: string[];

  /** The stream of `lines`. */
  function stream(lines: string[]): Readable {
    return Readable.from(lines.map((line) => `${line}\n`));
  }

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
    input: { includePending?: boolean; limit?: number; offset?: number } = {},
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
    const words = await readFile(WORDS_FIXTURE, "utf8");
    const bases = await readFile(BASES_FIXTURE, "utf8");

    wordLines = words.split("\n").filter(Boolean);
    baseLines = bases.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        IngestionModule,
        MorphemizeModule,
        ClusterAffixSensesModule,
        ComposeCandidatesModule,
        AssayCandidatesModule,
        ModelVerdictsModule,
        RecordCoinagesModule,
        ExportCandidatesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ExportCandidatesService);
    assays = database.module.get(AssayCandidatesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table review_decisions, coinages, surveys, ingestion_checkpoints, morphemes, senses, pronunciations, words cascade",
    );
    await database.module.get(IngestionService).ingest({
      identity: "lexicon",
      stream: stream([...wordLines, ...baseLines]),
    });
    await database.module
      .get(MorphemizeService)
      .morphemize({ identity: "lexicon", stream: stream(wordLines) });

    const senses = await database.dataSource.query<
      { id: string; position: number }[]
    >(`select id, position from senses order by id`);

    // Hand-built vectors are the disclosed test input that makes the clusters.
    await database.dataSource.query(
      `update senses set embedding = v.vector::halfvec(${WIDTH}),
              embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
         from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
      [
        senses.map(({ id }) => id),
        senses.map(({ position }) => vectorLiteral(vectorOf(position))),
        MODEL,
      ],
    );
    await database.module
      .get(ClusterAffixSensesService)
      .clusterAffixSenses({ embeddingModel: MODEL, minimumWords: 1 });
    ({ surveyId } = await database.module
      .get(ComposeCandidatesService)
      .composeCandidates());
    await assays.assayFormBlocking(surveyId);

    const passed = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form_verdict = 'passed' order by form",
    );

    await assays.recordVerdicts({
      assay: "attestation",
      verdicts: passed.map(({ id }) => ({
        candidateId: id,
        verdict: "passed" as const,
      })),
    });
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
      "update morpheme_senses set definition = 'not' from morphemes m where m.id = morpheme_id and m.form = 'un' and position = 0",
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
