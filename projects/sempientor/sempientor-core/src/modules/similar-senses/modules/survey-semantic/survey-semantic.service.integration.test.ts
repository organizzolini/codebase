import { createMock } from "@golevelup/ts-vitest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { postgresDataSourceOptions } from "@codebase/persistence";
import {
  DataSource,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "@codebase/sempientor-db";

import {
  clearSenses,
  placeSense,
} from "../../../../../testing/database/embeddings";
import { ingestLines, senseIds } from "../../../../../testing/database/lexicon";
import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../../../testing/database/sempientor-database";
import {
  readFixtureLines,
  removeLineFiles,
} from "../../../../../testing/line-files";
import { sparse } from "../../../../../testing/vectors";
import { AssaySurveyService } from "../../../compose-coinages/modules/assay-survey/assay-survey.service";
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { VectorsService } from "../../../embed-senses/modules/vectors/vectors.service";
import { DeterministicModelService } from "../../../model/modules/deterministic-model/deterministic-model.service";
import { SimilarSensesService } from "../../similar-senses.service";

import { PlaceAxesService } from "./modules/reduce-domain/modules/place-axes/place-axes.service";
import { ProbeExpressionsService } from "./modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service";
import { ProbePointsService } from "./modules/reduce-domain/modules/probe-points/probe-points.service";
import { EmptyDomainError } from "./modules/reduce-domain/reduce-domain.constants";
import { ReduceDomainService } from "./modules/reduce-domain/reduce-domain.service";
import { SurveySemanticService } from "./survey-semantic.service";

import type { AssayPhasesService } from "../../../compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service";
import type { Model } from "../../../model/model.types";
import type { AxisInput } from "./modules/reduce-domain/reduce-domain.types";
import type { SurveySemanticInput } from "./survey-semantic.types";
import type { GraphRunsService } from "@codebase/inference";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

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

/** The migration that labelled the cells recorded before the column. */
const LABEL_MIGRATION = "Migration1798860879807";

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

  /** Places four poles and four interior senses: eight of the sixteen cells are occupied. */
  async function placeSquare(): Promise<void> {
    await placeSense(database, ids[0], at(1, 0));
    await placeSense(database, ids[1], at(-1, 0));
    await placeSense(database, ids[2], at(0, 1));
    await placeSense(database, ids[3], at(0, -1));
    await placeSense(database, ids[4], at(0.6, 0.6));
    await placeSense(database, ids[5], at(-0.6, -0.6));
    await placeSense(database, ids[6], at(-0.6, 0.6));
    await placeSense(database, ids[7], at(0.3, -0.3));
  }

  /** The labels of a survey's gaps, best cell first. */
  async function formsOf(surveyId: string): Promise<string[]> {
    const rows = await database.dataSource.query<{ form: string }[]>(
      `select form from semantic_gaps where survey_id = $1 order by rank`,
      [surveyId],
    );

    return rows.map(({ form }) => form);
  }

  /** How many rows each survey table holds. */
  async function counts(): Promise<Record<string, number>> {
    const [row] = await database.dataSource.query<Record<string, number>[]>(
      `select (select count(*) from surveys)::int as surveys,
              (select count(*) from semantic_gaps)::int as gaps`,
    );

    return row ?? {};
  }

  beforeAll(async () => {
    database = await startSempientorDatabase(IngestionModule);

    const lines = await readFixtureLines("wiktionary/english-lexicon.jsonl");

    await ingestLines(database, lines);
    ids = await senseIds(database);
    const model = new DeterministicModelService();
    const similar = new SimilarSensesService(
      database.dataSource,
      model,
      new VectorsService(),
    );

    survey = new SurveySemanticService(
      database.dataSource,
      new ReduceDomainService(
        database.dataSource,
        new PlaceAxesService(new ProbeExpressionsService()),
        new ProbePointsService(
          database.dataSource,
          model,
          similar,
          new ProbeExpressionsService(),
        ),
        similar,
      ),
    );
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(`truncate table coinages, surveys cascade`);
    await clearSenses(database);
    await placeSquare();
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  it("records the empty cells as gap rows in rank order and none of the occupied ones", async () => {
    expect.hasAssertions();

    const summary = await survey.surveySemantic(input());
    const forms = await formsOf(summary.surveyId);

    expect(forms).toStrictEqual(SQUARE_CELLS);
    expect(forms).toHaveLength(8);
    expect(forms.filter((form) => OCCUPIED_CELLS.has(form))).toStrictEqual([]);
    await expect(counts()).resolves.toStrictEqual({
      gaps: 8,
      surveys: 1,
    });
    expect(summary).toMatchObject({
      cellsEmpty: 8,
      cellsOccupied: 8,
      cellsTotal: 16,
      coinagesCreated: 8,
      coinagesExisting: 0,
      coinagesRecorded: 8,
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
         from semantic_gaps s
        where s.survey_id = $1 order by s.rank limit 1`,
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

  it("labels a cell as the migration that filled older rows did", async () => {
    expect.hasAssertions();

    const { surveyId } = await survey.surveySemantic(input());
    const written = await formsOf(surveyId);
    const migrated = await new DataSource(
      postgresDataSourceOptions(database.container.connection, {
        entities: [],
        migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      }),
    ).initialize();
    const runner = migrated.createQueryRunner();

    try {
      const label = migrated.migrations.find(
        ({ name }) => name === LABEL_MIGRATION,
      );

      await runner.startTransaction();
      await label?.down(runner);
      await label?.up(runner);
      await runner.commitTransaction();

      expect(label).toBeDefined();
      await expect(formsOf(surveyId)).resolves.toStrictEqual(written);
      expect(written).toStrictEqual(SQUARE_CELLS);
    } finally {
      await runner.release();
      await migrated.destroy();
    }
  });

  it("keeps the best cells under a cap and says the rest were left out", async () => {
    expect.hasAssertions();

    const summary = await survey.surveySemantic(input({ limit: 3 }));

    await expect(formsOf(summary.surveyId)).resolves.toStrictEqual(
      SQUARE_CELLS.slice(0, 3),
    );
    expect(summary).toMatchObject({
      cellsEmpty: 8,
      coinagesCreated: 3,
      coinagesRecorded: 3,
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
      coinagesCreated: 0,
      coinagesExisting: 3,
      coinagesRecorded: 3,
    });
    expect(third.surveyId).toBe(first.surveyId);
    expect(third).toMatchObject({
      coinagesCreated: 2,
      coinagesExisting: 3,
      coinagesRecorded: 5,
    });
    await expect(formsOf(first.surveyId)).resolves.toStrictEqual(
      SQUARE_CELLS.slice(0, 5),
    );
    await expect(counts()).resolves.toStrictEqual({
      gaps: 5,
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
    await placeSense(database, ids[7], at(-0.25, -0.25));

    const second = await survey.surveySemantic(input());
    const forms = await formsOf(first.surveyId);

    expect(second.surveyId).toBe(first.surveyId);
    expect(second.cells.map(({ form }) => form)).not.toContain(
      "first:2/4 | second:2/4",
    );
    expect(second).toMatchObject({
      coinagesCreated: 1,
      coinagesExisting: 7,
      coinagesRecorded: 9,
    });
    expect(forms).toContain("first:2/4 | second:2/4");
    expect(forms).toContain("first:3/4 | second:2/4");
    expect(forms).toHaveLength(9);
  });

  it("records no candidate when the domain fills its grid, and still records the survey", async () => {
    expect.hasAssertions();

    const summary = await survey.surveySemantic(input({ size: 1 }));

    expect(summary).toMatchObject({
      cellsEmpty: 0,
      cellsOccupied: 1,
      cellsTotal: 1,
      coinagesCreated: 0,
      coinagesRecorded: 0,
      domainSize: 1,
      truncated: false,
    });
    await expect(counts()).resolves.toStrictEqual({
      gaps: 0,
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
      gaps: 0,
      surveys: 0,
    });
  });

  describe("downstream of a semantic survey", () => {
    it("is rejected by the assay service, which judges spellings", async () => {
      expect.hasAssertions();

      const { surveyId } = await survey.surveySemantic(input());
      const meaning = createMock<AssayPhasesService>();
      const assay = new AssaySurveyService(
        database.dataSource,
        createMock<GraphRunsService>(),
        meaning,
        createMock<Model>(),
      );

      await expect(assay.assaySurvey({ surveyId })).rejects.toThrow(
        /semantic survey: its candidates are empty cells/u,
      );
      expect(meaning.embedGlosses).not.toHaveBeenCalled();
    });
  });
});
