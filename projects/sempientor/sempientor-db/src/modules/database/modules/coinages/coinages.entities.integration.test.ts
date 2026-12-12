import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Candidate, Survey, surveyKind } from "../surveys/surveys.entities";

import { Coinage } from "./coinages.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** A definition a person might write for a coinage. */
const DEFINITION = "The ache of reading a sentence you wrote years ago.";

/**
 * Round-trips coinages through a throwaway Postgres migrated by the real
 * migrations, and asserts the written definition, the natural key and the
 * link to the candidate each came from.
 */
describe("coinages entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a candidate of the one survey, saving the survey first if needed. */
  async function saveCandidate(form: string): Promise<Candidate> {
    const surveys = database.repository(Survey);
    const candidates = database.repository(Candidate);
    const survey =
      (await surveys.findOneBy({ kind: surveyKind.morphological })) ??
      (await surveys.save(
        surveys.create({ kind: surveyKind.morphological, parameters: {} }),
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
      "truncate table coinages, candidates, surveys cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a coinage with its candidate and definition", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");
    const coinages = database.repository(Coinage);
    const saved = await coinages.save(
      coinages.create({ candidateId: candidate.id, definition: DEFINITION }),
    );

    await expect(
      coinages.findOneOrFail({
        relations: { candidate: true },
        where: { id: saved.id },
      }),
    ).resolves.toMatchObject({
      candidate: { form: "unkind", id: candidate.id },
      candidateId: candidate.id,
      definition: DEFINITION,
    });
  });

  it("allows one coinage per candidate and rejects a second", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");
    const other = await saveCandidate("unwrap");
    const coinages = database.repository(Coinage);

    await coinages.insert({
      candidateId: candidate.id,
      definition: DEFINITION,
    });

    await expect(
      coinages.insert({ candidateId: candidate.id, definition: "Another." }),
    ).rejects.toThrow(/coinages_candidate/);
    await expect(
      coinages.insert({ candidateId: other.id, definition: DEFINITION }),
    ).resolves.toBeDefined();
  });

  it("rejects an empty or blank definition", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");
    const coinages = database.repository(Coinage);

    await expect(
      coinages.insert({ candidateId: candidate.id, definition: "" }),
    ).rejects.toThrow(/coinages_definition_not_blank/);
    await expect(
      coinages.insert({ candidateId: candidate.id, definition: " \n\t " }),
    ).rejects.toThrow(/coinages_definition_not_blank/);
  });

  it("rejects a coinage with no candidate or a candidate that does not exist", async () => {
    expect.hasAssertions();

    const coinages = database.repository(Coinage);

    await expect(coinages.insert({ definition: DEFINITION })).rejects.toThrow(
      /candidate_id/,
    );
    await expect(
      coinages.insert({
        candidateId: "0192d3a0-0000-7000-8000-000000000000",
        definition: DEFINITION,
      }),
    ).rejects.toThrow(/foreign key/);
  });

  it("keeps a candidate that has a coinage from being deleted, and its survey", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");

    await database
      .repository(Coinage)
      .insert({ candidateId: candidate.id, definition: DEFINITION });

    await expect(
      database.repository(Candidate).delete(candidate.id),
    ).rejects.toThrow(/foreign key/);
    await expect(
      database.repository(Survey).delete(candidate.surveyId),
    ).rejects.toThrow(/foreign key/);
  });
});
