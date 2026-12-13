import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Candidate, Survey, surveyKind } from "../surveys/surveys.entities";

import {
  ReviewDecision,
  reviewDecisionKind,
} from "./review-decisions.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** A definition a person might write for a coinage. */
const DEFINITION = "The ache of reading a sentence you wrote years ago.";

/**
 * Round-trips review decisions through a throwaway Postgres migrated by the
 * real migrations, and asserts the natural key, the enum, the blank check
 * and the link to the candidate each decides.
 */
describe("review decisions entities", () => {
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
      "truncate table review_decisions, coinages, candidates, surveys cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a decision with its candidate and definition", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");
    const decisions = database.repository(ReviewDecision);
    const saved = await decisions.save(
      decisions.create({
        candidateId: candidate.id,
        decision: reviewDecisionKind.approved,
        definition: DEFINITION,
      }),
    );

    await expect(
      decisions.findOneOrFail({
        relations: { candidate: true },
        where: { id: saved.id },
      }),
    ).resolves.toMatchObject({
      candidate: { form: "unkind", id: candidate.id },
      candidateId: candidate.id,
      decision: "approved",
      definition: DEFINITION,
    });
  });

  it("keeps a decision with no definition, as an approval awaits one", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");
    const decisions = database.repository(ReviewDecision);
    const saved = await decisions.save(
      decisions.create({
        candidateId: candidate.id,
        decision: reviewDecisionKind.rejected,
      }),
    );

    await expect(
      decisions.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({ decision: "rejected", definition: null });
  });

  it("allows one decision per candidate and rejects a second", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");
    const other = await saveCandidate("unwrap");
    const decisions = database.repository(ReviewDecision);

    await decisions.insert({
      candidateId: candidate.id,
      decision: reviewDecisionKind.approved,
    });

    await expect(
      decisions.insert({
        candidateId: candidate.id,
        decision: reviewDecisionKind.rejected,
      }),
    ).rejects.toThrow(/review_decisions_candidate/);
    await expect(
      decisions.insert({
        candidateId: other.id,
        decision: reviewDecisionKind.rejected,
      }),
    ).resolves.toBeDefined();
  });

  it("rejects a blank definition and a decision that is neither approved nor rejected", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");
    const decisions = database.repository(ReviewDecision);

    await expect(
      decisions.insert({
        candidateId: candidate.id,
        decision: reviewDecisionKind.approved,
        definition: " \n\t ",
      }),
    ).rejects.toThrow(/review_decisions_definition_not_blank/);
    await expect(
      database.dataSource.query(
        "insert into review_decisions (candidate_id, decision) values ($1, 'pending')",
        [candidate.id],
      ),
    ).rejects.toThrow(/review_decision/);
  });

  it("rejects a decision with no candidate or a candidate that does not exist", async () => {
    expect.hasAssertions();

    const decisions = database.repository(ReviewDecision);

    await expect(
      decisions.insert({ decision: reviewDecisionKind.rejected }),
    ).rejects.toThrow(/candidate_id/);
    await expect(
      decisions.insert({
        candidateId: "0192d3a0-0000-7000-8000-000000000000",
        decision: reviewDecisionKind.rejected,
      }),
    ).rejects.toThrow(/foreign key/);
  });

  it("keeps a decided candidate from being deleted, and its survey", async () => {
    expect.hasAssertions();

    const candidate = await saveCandidate("unkind");

    await database.repository(ReviewDecision).insert({
      candidateId: candidate.id,
      decision: reviewDecisionKind.rejected,
    });

    await expect(
      database.repository(Candidate).delete(candidate.id),
    ).rejects.toThrow(/foreign key/);
    await expect(
      database.repository(Survey).delete(candidate.surveyId),
    ).rejects.toThrow(/foreign key/);
  });
});
