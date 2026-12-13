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
import { AWAITING_SQL } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/define-coinages/define-coinages.constants";
import { ExportCandidatesService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/export-candidates/export-candidates.service";
import { ImportReviewService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/import-review/import-review.service";
import { SemanticCellError } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/record-coinages/record-coinages.constants";
import { RecordCoinagesService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/record-coinages/record-coinages.service";
import { RenderDictionaryService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/render-dictionary/render-dictionary.service";
import { RenderSummariesService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/render-summaries/render-summaries.service";
import { DeterministicModelService } from "../../../../../deterministic-model/deterministic-model.service";
import { vectorLiteral } from "../../../../../embed-senses/embed-senses.utilities";
import { IngestionModule } from "../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../ingestion/ingestion.service";
import { SimilarSensesService } from "../../../../similar-senses.service";
import { ProbePointsService } from "../../../probe-points/probe-points.service";
import { EmptyDomainError } from "../../reduce-domain.constants";
import { ReduceDomainService } from "../../reduce-domain.service";

import { SurveySemanticService } from "./survey-semantic.service";

import type { AssayCandidatesService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/assay-candidates/assay-candidates.service";
import type { AttestCandidatesService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/assay-candidates/modules/attest-candidates/attest-candidates.service";
import type { BlockMeaningService } from "../../../../../cluster-affix-senses/modules/compose-candidates/modules/assay-candidates/modules/block-meaning/block-meaning.service";
import type { AxisInput } from "../../reduce-domain.types";
import type { SurveySemanticInput } from "./survey-semantic.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon slice whose senses are placed. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/english-lexicon.jsonl",
);

/** The model every healthy embedding carries. */
const BASE_MODEL = "deterministic/text-hash";

/** The width of the stored vectors. */
const WIDTH = 4096;

/** The empty cells of the square, best first. */
const SQUARE_CELLS = [
  "first:2/4 | second:2/4",
  "first:2/4 | second:3/4",
  "first:3/4 | second:3/4",
  "first:2/4 | second:1/4",
  "first:2/4 | second:4/4",
  "first:4/4 | second:2/4",
  "first:1/4 | second:2/4",
  "first:4/4 | second:1/4",
];

/** The labels of the cells a sense falls in. */
const OCCUPIED_CELLS = new Set([
  "first:1/4 | second:1/4",
  "first:1/4 | second:3/4",
  "first:1/4 | second:4/4",
  "first:3/4 | second:1/4",
  "first:3/4 | second:2/4",
  "first:3/4 | second:4/4",
  "first:4/4 | second:3/4",
  "first:4/4 | second:4/4",
]);

/** A unit vector at `x` and `y` on the axes with poles on dimensions 0, 1 and 2, 3. */
function at(x: number, y: number): number[] {
  return sparse({
    0: Math.max(x, 0),
    1: Math.max(-x, 0),
    2: Math.max(y, 0),
    3: Math.max(-y, 0),
    4: Math.sqrt(1 - x ** 2 - y ** 2),
  });
}

/** The vector with these dimensions set and every other zero. */
function sparse(components: Record<number, number>): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  for (const [dimension, value] of Object.entries(components)) {
    vector[Number(dimension)] = value;
  }

  return vector;
}

describe(SurveySemanticService, () => {
  let database: DatabaseTestingModule;
  let ids: string[];
  let survey: SurveySemanticService;

  /** An axis whose poles are single senses. */
  function axis(name: string, positive: string, negative: string): AxisInput {
    return {
      name,
      negative: [{ sense: negative }],
      positive: [{ sense: positive }],
    };
  }

  /** The two axes of the square and a survey input over them. */
  function input(
    overrides: Partial<SurveySemanticInput> = {},
  ): SurveySemanticInput {
    return {
      axes: [
        axis("first", ids[0] ?? "", ids[1] ?? ""),
        axis("second", ids[2] ?? "", ids[3] ?? ""),
      ],
      bins: 4,
      seeds: [{ sense: ids[0] ?? "" }],
      ...overrides,
    };
  }

  /** Gives a sense this vector, as the model that made it. */
  async function place(
    id: string | undefined,
    vector: number[],
  ): Promise<void> {
    await database.dataSource.query(
      `update senses set embedding = $2::halfvec(4096), embedding_model = $3,
              embedding_dimensions = $4, embedding_version = 'test' where id = $1`,
      [id, vectorLiteral(vector), BASE_MODEL, WIDTH],
    );
  }

  /** Places four poles and four interior senses: eight of the sixteen cells are occupied. */
  async function placeSquare(): Promise<void> {
    await place(ids[0], at(1, 0));
    await place(ids[1], at(-1, 0));
    await place(ids[2], at(0, 1));
    await place(ids[3], at(0, -1));
    await place(ids[4], at(0.6, 0.6));
    await place(ids[5], at(-0.6, -0.6));
    await place(ids[6], at(-0.6, 0.6));
    await place(ids[7], at(0.3, -0.3));
  }

  /** A survey's candidate forms, best cell first. */
  async function formsOf(surveyId: string): Promise<string[]> {
    const rows = await database.dataSource.query<{ form: string }[]>(
      `select c.form from candidates c join semantic_cells s on s.candidate_id = c.id
        where c.survey_id = $1 order by s.rank, c.form`,
      [surveyId],
    );

    return rows.map(({ form }) => form);
  }

  /** How many rows each survey table holds. */
  async function counts(): Promise<Record<string, number>> {
    const [row] = await database.dataSource.query<Record<string, number>[]>(
      `select (select count(*) from surveys)::int as surveys,
              (select count(*) from candidates)::int as candidates,
              (select count(*) from semantic_cells)::int as cells`,
    );

    return row ?? {};
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });

    const text = await readFile(FIXTURE, "utf8");
    const lines = text.split("\n").filter(Boolean);

    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(
          Readable.from(lines.map((line) => `${line}\n`)),
          "jsonl",
        ),
      );
    const rows = await database.dataSource.query<{ id: string }[]>(
      "select id from senses order by id",
    );

    ids = rows.map(({ id }) => id);
    const model = new DeterministicModelService();
    const similar = new SimilarSensesService(database.dataSource, model);

    survey = new SurveySemanticService(
      database.dataSource,
      new ReduceDomainService(
        database.dataSource,
        new ProbePointsService(database.dataSource, model, similar),
        similar,
      ),
    );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      `truncate table semantic_cells, coinages, review_decisions, model_verdicts,
              occupancies, candidate_parts, candidates, surveys cascade`,
    );
    await database.dataSource.query(
      `update senses set embedding = null, embedding_model = null,
              embedding_dimensions = null, embedding_version = null`,
    );
    await placeSquare();
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("records the empty cells as candidates in rank order and none of the occupied ones", async () => {
    expect.hasAssertions();

    const summary = await survey.surveySemantic(input());
    const forms = await formsOf(summary.surveyId);

    expect(forms).toStrictEqual(SQUARE_CELLS);
    expect(forms).toHaveLength(8);
    expect(forms.filter((form) => OCCUPIED_CELLS.has(form))).toStrictEqual([]);
    expect(summary).toMatchObject({
      candidatesCreated: 8,
      candidatesExisting: 0,
      candidatesRecorded: 8,
      cellsEmpty: 8,
      cellsOccupied: 8,
      cellsTotal: 16,
      domainSize: 8,
      truncated: false,
    });
    expect(summary.cells.map(({ form }) => form)).toStrictEqual(SQUARE_CELLS);
    expect(summary.axes.map(({ bins, name }) => [name, bins])).toStrictEqual([
      ["first", 4],
      ["second", 4],
    ]);
  });

  it("stores the survey under the semantic marker and each cell with its rank and context", async () => {
    expect.hasAssertions();

    const { surveyId } = await survey.surveySemantic(input());
    const [stored] = await database.dataSource.query<
      { kind: string; parameters: Record<string, unknown> }[]
    >("select kind::text, parameters from surveys where id = $1", [surveyId]);
    const [top] = await database.dataSource.query<
      {
        cell: {
          bounds: { axis: string; bin: number; from: number; to: number }[];
          grid: { cells: number; occupied: number };
          neighbors: { lemma: string; senseId: string }[];
        };
        occupied_neighbors: number;
        rank: number;
      }[]
    >(
      `select s.rank, s.occupied_neighbors, s.cell
         from semantic_cells s join candidates c on c.id = s.candidate_id
        where c.survey_id = $1 order by s.rank limit 1`,
      [surveyId],
    );

    expect(stored).toMatchObject({
      kind: "morphological",
      parameters: { bins: 4, size: 300, survey: "semantic" },
    });
    expect(stored?.parameters).not.toHaveProperty("limit");
    expect(top?.rank).toBe(1);
    expect(top?.occupied_neighbors).toBe(4);
    expect(top?.cell.grid).toStrictEqual({ cells: 16, occupied: 8 });
    expect(top?.cell.bounds.map(({ axis, bin }) => [axis, bin])).toStrictEqual([
      ["first", 2],
      ["second", 2],
    ]);
    expect(top?.cell.bounds[0]?.from).toBeCloseTo(-0.5, 2);
    expect(top?.cell.bounds[0]?.to).toBeCloseTo(0, 2);
    expect(top?.cell.neighbors.map(({ senseId }) => senseId)).toStrictEqual([
      ids[5],
      ids[7],
      expect.any(String) as string,
    ]);
  });

  it("keeps the best cells under a cap and says the rest were left out", async () => {
    expect.hasAssertions();

    const summary = await survey.surveySemantic(input({ limit: 3 }));

    await expect(formsOf(summary.surveyId)).resolves.toStrictEqual(
      SQUARE_CELLS.slice(0, 3),
    );
    expect(summary).toMatchObject({
      candidatesCreated: 3,
      candidatesRecorded: 3,
      cellsEmpty: 8,
      truncated: true,
    });
  });

  it("adds nothing on a rerun under the same parameters, and the next cells under a higher limit", async () => {
    expect.hasAssertions();

    const first = await survey.surveySemantic(input({ limit: 3 }));
    const again = await survey.surveySemantic(input({ limit: 3 }));
    const third = await survey.surveySemantic(input({ limit: 5 }));

    expect(again.surveyId).toBe(first.surveyId);
    expect(again).toMatchObject({
      candidatesCreated: 0,
      candidatesExisting: 3,
      candidatesRecorded: 3,
    });
    expect(third.surveyId).toBe(first.surveyId);
    expect(third).toMatchObject({
      candidatesCreated: 2,
      candidatesExisting: 3,
      candidatesRecorded: 5,
    });
    await expect(formsOf(first.surveyId)).resolves.toStrictEqual(
      SQUARE_CELLS.slice(0, 5),
    );
    await expect(counts()).resolves.toStrictEqual({
      candidates: 5,
      cells: 5,
      surveys: 1,
    });
  });

  it("is the same survey whatever the order of the keys, and a new one when a parameter differs", async () => {
    expect.hasAssertions();

    const base = await survey.surveySemantic(input());
    const { axes, bins, seeds } = input();
    const reordered = await survey.surveySemantic({ axes, bins, seeds });
    const fewerBins = await survey.surveySemantic(input({ bins: 3 }));
    const smaller = await survey.surveySemantic(input({ size: 6 }));

    expect(reordered.surveyId).toBe(base.surveyId);
    expect(
      new Set([base, fewerBins, smaller].map(({ surveyId }) => surveyId)),
    ).toHaveProperty("size", 3);
    expect(fewerBins.cellsTotal).toBe(9);
    expect(smaller.domainSize).toBe(6);
    await expect(counts()).resolves.toMatchObject({ surveys: 3 });
  });

  it("never rewrites or removes a recorded cell when the domain moves, and records the cells it newly leaves empty", async () => {
    expect.hasAssertions();

    const first = await survey.surveySemantic(input());

    // The sense in cell 3/2 moves into the best empty cell, 2/2.
    await place(ids[7], at(-0.25, -0.25));

    const second = await survey.surveySemantic(input());
    const forms = await formsOf(first.surveyId);

    expect(second.surveyId).toBe(first.surveyId);
    expect(second.cells.map(({ form }) => form)).not.toContain(
      "first:2/4 | second:2/4",
    );
    expect(second).toMatchObject({
      candidatesCreated: 1,
      candidatesExisting: 7,
      candidatesRecorded: 9,
    });
    expect(forms).toContain("first:2/4 | second:2/4");
    expect(forms).toContain("first:3/4 | second:2/4");
    expect(forms).toHaveLength(9);
  });

  it("records no candidate when the domain fills its grid, and still records the survey", async () => {
    expect.hasAssertions();

    const summary = await survey.surveySemantic(input({ size: 1 }));

    expect(summary).toMatchObject({
      candidatesCreated: 0,
      candidatesRecorded: 0,
      cellsEmpty: 0,
      cellsOccupied: 1,
      cellsTotal: 1,
      domainSize: 1,
      truncated: false,
    });
    await expect(counts()).resolves.toStrictEqual({
      candidates: 0,
      cells: 0,
      surveys: 1,
    });
  });

  it("refuses one axis, bins out of range, a limit of zero and an empty domain", async () => {
    expect.hasAssertions();

    const [only] = input().axes;

    await expect(
      survey.surveySemantic(input({ axes: only === undefined ? [] : [only] })),
    ).rejects.toThrow(ZodError);
    await expect(survey.surveySemantic(input({ bins: 1 }))).rejects.toThrow(
      ZodError,
    );
    await expect(survey.surveySemantic(input({ bins: 11 }))).rejects.toThrow(
      ZodError,
    );
    await expect(survey.surveySemantic(input({ bins: 2.5 }))).rejects.toThrow(
      ZodError,
    );
    await expect(survey.surveySemantic(input({ limit: 0 }))).rejects.toThrow(
      ZodError,
    );
    await expect(
      survey.surveySemantic(input({ partOfSpeech: "adv" })),
    ).rejects.toThrow(EmptyDomainError);
    await expect(counts()).resolves.toStrictEqual({
      candidates: 0,
      cells: 0,
      surveys: 0,
    });
  });

  describe("downstream of a semantic survey", () => {
    it("is rejected by the assay service, which judges spellings", async () => {
      expect.hasAssertions();

      const { surveyId } = await survey.surveySemantic(input());
      const assayCandidates = createMock<AssayCandidatesService>();
      const assay = new AssaySurveyService(
        assayCandidates,
        createMock<AttestCandidatesService>(),
        createMock<BlockMeaningService>(),
        database.dataSource,
      );

      await expect(assay.assaySurvey({ surveyId })).rejects.toThrow(
        /semantic survey: its candidates are empty cells/u,
      );
      expect(assayCandidates.assayFormBlocking).not.toHaveBeenCalled();
    });

    it("exports its cells only with pending included, best cell first, with the cell as evidence", async () => {
      expect.hasAssertions();

      const { surveyId } = await survey.surveySemantic(input());
      const exporter = new ExportCandidatesService(database.dataSource);

      await expect(
        exporter.exportCandidates({ surveyId }),
      ).resolves.toMatchObject({ exported: 0, total: 0 });

      const exported = await exporter.exportCandidates({
        includePending: true,
        surveyId,
      });

      expect(exported.candidates.map(({ form }) => form)).toStrictEqual(
        SQUARE_CELLS,
      );
      expect(exported.candidates[0]).not.toHaveProperty("cellRank");
      expect(exported.text).toContain("## 1. first:2/4 | second:2/4");
      expect(exported.text).toContain("- Cell:");
      expect(exported.text).toContain(
        "  - first: bin 2 of 4, from -0.500 to 0.000",
      );
      expect(exported.text).toContain("- Nearest senses:");
      expect(exported.text).not.toContain("- Parts:");
    });

    it("summarizes its grid and says assays do not apply", async () => {
      expect.hasAssertions();

      await survey.surveySemantic(input());

      const { files } = await new RenderSummariesService(
        database.dataSource,
      ).renderSummaries();
      const file = files.find(({ name }) => name.startsWith("semantic-"));

      expect(file?.text).toContain("# Semantic survey");
      expect(file?.text).toContain(
        "- Generated: 8 candidates, each an empty cell",
      );
      expect(file?.text).toContain(
        "- Cells in the grid: 16, of which 8 hold a sense and 8 are empty",
      );
      expect(file?.text).toContain("Assays do not apply: a semantic survey");
      expect(file?.text).not.toContain("Occupied by an attested word");
      expect(files[0]?.text).toContain("semantic survey");
    });

    /** The candidate id of a cell by its label. */
    async function cellId(surveyId: string, form: string): Promise<string> {
      const [row] = await database.dataSource.query<{ id: string }[]>(
        "select id from candidates where survey_id = $1 and form = $2",
        [surveyId, form],
      );

      return row?.id ?? "";
    }

    it("leaves a cell out of the dictionary even when a coinage row exists for it", async () => {
      expect.hasAssertions();

      const { surveyId } = await survey.surveySemantic(input());

      await database.dataSource.query(
        "insert into coinages (candidate_id, definition) values ($1, $2)",
        [
          await cellId(surveyId, "first:2/4 | second:2/4"),
          "A meaning between two poles that no word holds.",
        ],
      );

      const { count, headwords, text } = await new RenderDictionaryService(
        database.dataSource,
      ).renderDictionary();

      expect([count, headwords]).toStrictEqual([0, 0]);
      expect(text).not.toContain("first:2/4");
      expect(text).not.toContain("no word holds");
    });

    it("refuses to record or revise a coinage on a cell, and records none", async () => {
      expect.hasAssertions();

      const { surveyId } = await survey.surveySemantic(input());
      const candidateId = await cellId(surveyId, "first:2/4 | second:2/4");
      const coinages = new RecordCoinagesService(database.dataSource);
      const request = { candidateId, definition: "A meaning with no word." };

      await expect(coinages.recordCoinage(request)).rejects.toThrow(
        SemanticCellError,
      );
      await expect(coinages.reviseCoinage(request)).rejects.toThrow(
        "is a semantic cell, which has no word yet",
      );
      await expect(
        database.dataSource.query("select 1 from coinages"),
      ).resolves.toHaveLength(0);
    });

    it("never asks for a definition of an approved cell", async () => {
      expect.hasAssertions();

      const { surveyId } = await survey.surveySemantic(input());

      await database.dataSource.query(
        "insert into review_decisions (candidate_id, decision) values ($1, 'approved')",
        [await cellId(surveyId, "first:2/4 | second:2/4")],
      );

      await expect(
        database.dataSource.query(AWAITING_SQL, [null, 10]),
      ).resolves.toHaveLength(0);
      await expect(
        database.dataSource.query(AWAITING_SQL, [surveyId, 10]),
      ).resolves.toHaveLength(0);
    });

    it("reports an approved cell as a row error, still rejects one, and writes no coinage", async () => {
      expect.hasAssertions();

      const { surveyId } = await survey.surveySemantic(input());
      const { text } = await new ExportCandidatesService(
        database.dataSource,
      ).exportCandidates({ includePending: true, surveyId });
      const [head = "", first = "", second = "", ...rest] =
        text.split(/\n(?=## \d+\. )/);
      const marked = [
        head,
        first
          .replace("- Decision: pending", "- Decision: approved")
          .replace("- Definition:", "- Definition: A meaning with no word."),
        second.replace("- Decision: pending", "- Decision: rejected"),
        ...rest,
      ].join("\n");
      const summary = await new ImportReviewService(
        database.dataSource,
        new RecordCoinagesService(database.dataSource),
      ).importReview({ text: marked });

      expect(summary.errors).toHaveLength(1);
      expect(summary.errors[0]?.message).toContain(
        "first:2/4 | second:2/4 is a semantic cell, which has no word yet",
      );
      expect(summary.rejected.imported).toBe(1);
      expect(summary.approved.imported).toBe(0);
      expect(summary.coinages).toStrictEqual({ recorded: 0, revised: 0 });
      await expect(
        database.dataSource.query<{ decision: string }[]>(
          "select decision from review_decisions",
        ),
      ).resolves.toStrictEqual([{ decision: "rejected" }]);
      await expect(
        database.dataSource.query("select 1 from coinages"),
      ).resolves.toHaveLength(0);
    });
  });
});
