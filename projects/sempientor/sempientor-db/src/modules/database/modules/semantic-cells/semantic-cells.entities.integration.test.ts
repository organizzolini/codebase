import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Candidate, Survey, surveyKind } from "../surveys/surveys.entities";

import { SemanticCell } from "./semantic-cells.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** A cell with its bounds and nearest senses. */
const CELL = {
  coordinates: [{ axis: "size", bin: 2, bins: 5, from: -0.2, to: 0.4 }],
  neighbors: [{ distance: 0.5, lemma: "king", senseId: "s" }],
};

/**
 * Round-trips semantic cells through a throwaway Postgres migrated by the
 * real migrations, and asserts the natural key and the link to the candidate
 * each cell belongs to.
 */
describe("semantic cells entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a candidate of the one survey, saving the survey first if needed. */
  async function saveCandidate(form: string): Promise<Candidate> {
    const surveys = database.repository(Survey);
    const candidates = database.repository(Candidate);
    const survey =
      (await surveys.findOneBy({ kind: surveyKind.morphological })) ??
      (await surveys.save(
        surveys.create({
          kind: surveyKind.morphological,
          parameters: { survey: "semantic" },
        }),
      ));

    return candidates.save(candidates.create({ form, surveyId: survey.id }));
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table semantic_cells, candidates, surveys cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a cell with its candidate, rank and context", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("size:2/5");
    const cells = database.repository(SemanticCell);
    const saved = await cells.save(
      cells.create({
        candidateId: candidate.id,
        cell: CELL,
        occupiedNeighbors: 3,
        rank: 1,
      }),
    );

    await expect(
      cells.findOneOrFail({
        relations: { candidate: true },
        where: { id: saved.id },
      }),
    ).resolves.toMatchObject({
      candidate: { form: "size:2/5", id: candidate.id },
      cell: CELL,
      occupiedNeighbors: 3,
      rank: 1,
    });
  });

  it("allows one cell per candidate and rejects a second", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("size:2/5");
    const other = await saveCandidate("size:3/5");
    const cells = database.repository(SemanticCell);
    const values = { cell: CELL, occupiedNeighbors: 0, rank: 1 };

    await cells.insert({ ...values, candidateId: candidate.id });

    await expect(
      cells.insert({ ...values, candidateId: candidate.id }),
    ).rejects.toThrow(/semantic_cells_candidate/);
    await expect(
      cells.insert({ ...values, candidateId: other.id }),
    ).resolves.toBeDefined();
  });

  it("rejects a cell with no candidate or a candidate that does not exist", async () => {
    expect.hasAssertions();

    const cells = database.repository(SemanticCell);
    const values = { cell: CELL, occupiedNeighbors: 0, rank: 1 };

    await expect(cells.insert(values)).rejects.toThrow(/candidate_id/);
    await expect(
      cells.insert({
        ...values,
        candidateId: "0192d3a0-0000-7000-8000-000000000000",
      }),
    ).rejects.toThrow(/foreign key/);
  });

  it("deletes a cell with its candidate", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("size:2/5");
    const cells = database.repository(SemanticCell);

    await cells.insert({
      candidateId: candidate.id,
      cell: CELL,
      occupiedNeighbors: 0,
      rank: 1,
    });
    await database.repository(Candidate).delete(candidate.id);

    await expect(cells.count()).resolves.toBe(0);
  });
});
