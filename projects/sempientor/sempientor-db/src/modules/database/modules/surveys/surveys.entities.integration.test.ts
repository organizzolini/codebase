import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Affix } from "../affixes/affixes.entities";
import { Word } from "../lexicon/lexicon.entities";
import { MorphemeSense } from "../morpheme-senses/morpheme-senses.entities";
import { Morpheme } from "../morphemization/morphemization.entities";

import {
  assayVerdict,
  attestationSource,
  Candidate,
  CandidatePart,
  modelAssay,
  ModelVerdict,
  Occupancy,
  Survey,
  surveyKind,
} from "./surveys.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The parameters a morphological survey ran under in these tests. */
const PARAMETERS = { maximumDepth: 2, minimumProductivity: 0.1 };

/**
 * Round-trips surveys, their candidates with provenance, and the occupancies
 * linking attested words to candidates through a throwaway Postgres migrated
 * by the real migrations, and asserts the natural keys, foreign keys and cascades.
 */
describe("surveys entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a survey of the morphological kind under parameters. */
  async function saveSurvey(
    parameters: Record<string, unknown> = PARAMETERS,
  ): Promise<Survey> {
    const surveys = database.repository(Survey);

    return surveys.save(
      surveys.create({ kind: surveyKind.morphological, parameters }),
    );
  }

  /** Saves a candidate form of a survey. */
  async function saveCandidate(
    survey: Survey,
    form: string,
  ): Promise<Candidate> {
    const candidates = database.repository(Candidate);

    return candidates.save(candidates.create({ form, surveyId: survey.id }));
  }

  /** Saves an attested word with a lemma. */
  async function saveWord(lemma: string): Promise<Word> {
    const words = database.repository(Word);

    return words.save(words.create({ lemma, partOfSpeech: "noun" }));
  }

  /** Saves a morpheme; a prefix or suffix also becomes an affix of the same id. */
  async function saveMorpheme(
    form: string,
    kind: Morpheme["kind"],
  ): Promise<Morpheme> {
    const morphemes = database.repository(Morpheme);
    const saved = await morphemes.save(morphemes.create({ form, kind }));

    if (kind === "prefix" || kind === "suffix") {
      const affixes = database.repository(Affix);

      await affixes.save(affixes.create({ form, id: saved.id, kind }));
    }

    return saved;
  }

  /** Saves an occupancy of a candidate by a word. */
  async function occupy(candidate: Candidate, word: Word): Promise<Occupancy> {
    const occupancies = database.repository(Occupancy);

    return occupancies.save(
      occupancies.create({ candidateId: candidate.id, wordId: word.id }),
    );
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
      "truncate table occupancies, candidate_parts, candidates, surveys, morpheme_senses, affixes, morphemes, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a survey with its kind, parameters and creation time", async () => {
    expect.hasAssertions();

    const saved = await saveSurvey();
    const found = await database
      .repository(Survey)
      .findOneByOrFail({ id: saved.id });

    expect(found).toMatchObject({
      kind: "morphological",
      parameters: PARAMETERS,
    });
    expect(found.createdAt).toBeInstanceOf(Date);
  });

  it("leaves a new candidate pending and keeps one that failed", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "unkind");
    const candidates = database.repository(Candidate);
    const found = await candidates.findOneByOrFail({ id: candidate.id });

    expect(found.formVerdict).toBeNull();
    expect(found.attestationVerdict).toBeNull();

    await candidates.update(candidate.id, {
      attestationVerdict: assayVerdict.passed,
      formVerdict: assayVerdict.failed,
    });

    await expect(
      candidates.findOneByOrFail({ id: candidate.id }),
    ).resolves.toMatchObject({
      attestationVerdict: "passed",
      formVerdict: "failed",
    });
    await expect(
      database.dataSource.query(
        "update candidates set form_verdict = 'maybe' where id = $1",
        [candidate.id],
      ),
    ).rejects.toThrow(/assay_verdict/);
  });

  it("records where attestation found a failed candidate and rejects an unknown source", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "unkind");
    const candidates = database.repository(Candidate);

    await expect(
      candidates.findOneByOrFail({ id: candidate.id }),
    ).resolves.toMatchObject({ attestationSource: null });

    await candidates.update(candidate.id, {
      attestationSource: attestationSource.both,
      attestationVerdict: assayVerdict.failed,
    });

    await expect(
      candidates.findOneByOrFail({ id: candidate.id }),
    ).resolves.toMatchObject({
      attestationSource: "both",
      attestationVerdict: "failed",
    });
    await expect(
      database.dataSource.query(
        "update candidates set attestation_source = 'dream' where id = $1",
        [candidate.id],
      ),
    ).rejects.toThrow(/attestation_source/);
  });

  it("lets an upsert by kind and parameters keep one survey", async () => {
    expect.hasAssertions();

    const saved = await saveSurvey();

    await database
      .repository(Survey)
      .upsert({ kind: surveyKind.morphological, parameters: PARAMETERS }, [
        "kind",
        "parameters",
      ]);
    await saveSurvey({ maximumDepth: 3 });

    await expect(database.repository(Survey).count()).resolves.toBe(2);
    await expect(
      database.repository(Survey).countBy({ id: saved.id }),
    ).resolves.toBe(1);
  });

  it("rejects an unknown survey kind", async () => {
    expect.hasAssertions();

    await expect(
      database.dataSource.query(
        "insert into surveys (kind, parameters) values ('astrological', '{}')",
      ),
    ).rejects.toThrow(/invalid input value for enum/u);
  });

  it("round-trips a candidate with the morphemes and senses composing it", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "describal");
    const describe_ = await saveMorpheme("describe", "root");
    const al = await saveMorpheme("al", "suffix");
    const senses = database.repository(MorphemeSense);
    const relating = await senses.save(
      senses.create({ affixId: al.id, position: 0 }),
    );
    const parts = database.repository(CandidatePart);

    await parts.save([
      parts.create({
        candidateId: candidate.id,
        position: 0,
        rootId: describe_.id,
      }),
      parts.create({
        affixId: al.id,
        candidateId: candidate.id,
        position: 1,
        senseId: relating.id,
      }),
    ]);

    const found = await database.repository(Candidate).findOneOrFail({
      order: { parts: { position: "asc" } },
      relations: { parts: { affix: true, root: true, sense: true } },
      where: { id: candidate.id },
    });

    expect(found.form).toBe("describal");
    expect(
      found.parts.map(({ affix, root, sense }) => [
        root?.form ?? affix?.form,
        sense?.id ?? null,
      ]),
    ).toStrictEqual([
      ["describe", null],
      ["al", relating.id],
    ]);
  });

  it("rejects a second candidate of a survey with the same form", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const other = await saveSurvey({ maximumDepth: 3 });

    await saveCandidate(survey, "describal");
    await saveCandidate(other, "describal");

    await expect(saveCandidate(survey, "describal")).rejects.toThrow(
      /candidates_survey_form/u,
    );
  });

  it("lets an upsert by survey and form update the candidate in place", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const saved = await saveCandidate(survey, "describal");

    await database
      .repository(Candidate)
      .upsert({ form: "describal", surveyId: survey.id }, ["surveyId", "form"]);

    await expect(database.repository(Candidate).count()).resolves.toBe(1);
    await expect(
      database.repository(Candidate).countBy({ id: saved.id }),
    ).resolves.toBe(1);
  });

  it("rejects a second part of a candidate at the same position", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "describal");
    const al = await saveMorpheme("al", "suffix");
    const ing = await saveMorpheme("ing", "suffix");
    const parts = database.repository(CandidatePart);

    await parts.save(
      parts.create({
        affixId: al.id,
        candidateId: candidate.id,
        position: 0,
      }),
    );

    await expect(
      parts.save(
        parts.create({
          affixId: ing.id,
          candidateId: candidate.id,
          position: 0,
        }),
      ),
    ).rejects.toThrow(/candidate_parts_candidate_position/u);
  });

  it("links an attested word as the occupant of a candidate and keeps both", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "arrival");
    const word = await saveWord("arrival");

    await occupy(candidate, word);

    const found = await database.repository(Occupancy).findOneOrFail({
      relations: { candidate: true, word: true },
      where: { candidateId: candidate.id },
    });

    expect(found.word?.lemma).toBe("arrival");
    expect(found.candidate?.form).toBe("arrival");
    await expect(database.repository(Candidate).count()).resolves.toBe(1);
    await expect(database.repository(Word).count()).resolves.toBe(1);
  });

  it("rejects the same word occupying a candidate twice", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "arrival");
    const word = await saveWord("arrival");

    await occupy(candidate, word);

    await expect(occupy(candidate, word)).rejects.toThrow(
      /occupancies_candidate_word/u,
    );
  });

  it("lets two words occupy one candidate and one word occupy many", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const arrival = await saveCandidate(survey, "arrival");
    const other = await saveCandidate(survey, "arrivals");
    const noun = await saveWord("arrival");
    const verb = await database
      .repository(Word)
      .save(
        database
          .repository(Word)
          .create({ lemma: "arrival", partOfSpeech: "adj" }),
      );

    await occupy(arrival, noun);
    await occupy(arrival, verb);
    await occupy(other, noun);

    await expect(database.repository(Occupancy).count()).resolves.toBe(3);
  });

  it("lets an upsert by candidate and word keep one occupancy", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "arrival");
    const word = await saveWord("arrival");

    await occupy(candidate, word);
    await database
      .repository(Occupancy)
      .upsert({ candidateId: candidate.id, wordId: word.id }, [
        "candidateId",
        "wordId",
      ]);

    await expect(database.repository(Occupancy).count()).resolves.toBe(1);
  });

  it("deletes candidates, parts and occupancies with their survey and keeps the word", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "arrival");
    const word = await saveWord("arrival");
    const al = await saveMorpheme("al", "suffix");
    const parts = database.repository(CandidatePart);

    await parts.save(
      parts.create({
        affixId: al.id,
        candidateId: candidate.id,
        position: 0,
      }),
    );
    await occupy(candidate, word);
    await database.repository(Survey).delete({ id: survey.id });

    await expect(database.repository(Candidate).count()).resolves.toBe(0);
    await expect(parts.count()).resolves.toBe(0);
    await expect(database.repository(Occupancy).count()).resolves.toBe(0);
    await expect(database.repository(Word).count()).resolves.toBe(1);
  });

  it("deletes occupancies with their word and keeps the candidate", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "arrival");
    const word = await saveWord("arrival");

    await occupy(candidate, word);
    await database.repository(Word).delete({ id: word.id });

    await expect(database.repository(Occupancy).count()).resolves.toBe(0);
    await expect(
      database.repository(Candidate).countBy({ id: candidate.id }),
    ).resolves.toBe(1);
  });

  it("clears a part's sense when the sense is deleted and keeps the part", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "describal");
    const al = await saveMorpheme("al", "suffix");
    const senses = database.repository(MorphemeSense);
    const relating = await senses.save(
      senses.create({ affixId: al.id, position: 0 }),
    );
    const parts = database.repository(CandidatePart);
    const part = await parts.save(
      parts.create({
        affixId: al.id,
        candidateId: candidate.id,
        position: 0,
        senseId: relating.id,
      }),
    );

    await senses.delete({ id: relating.id });

    await expect(parts.findOneByOrFail({ id: part.id })).resolves.toMatchObject(
      { affixId: al.id, senseId: null },
    );
  });

  it("refuses to delete a root morpheme or an affix a candidate was composed from", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "describal");
    const describe_ = await saveMorpheme("describe", "root");
    const al = await saveMorpheme("al", "suffix");
    const parts = database.repository(CandidatePart);

    await parts.save([
      parts.create({
        candidateId: candidate.id,
        position: 0,
        rootId: describe_.id,
      }),
      parts.create({ affixId: al.id, candidateId: candidate.id, position: 1 }),
    ]);

    await expect(
      database.repository(Morpheme).delete({ id: describe_.id }),
    ).rejects.toThrow(/violates RESTRICT setting of foreign key/u);
    await expect(
      database.repository(Affix).delete({ id: al.id }),
    ).rejects.toThrow(/violates RESTRICT setting of foreign key/u);
  });

  it("keeps one model verdict per judgment, adds a record per model version, and cascades", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const candidate = await saveCandidate(survey, "describal");
    const verdicts = database.repository(ModelVerdict);
    const judgment = {
      assay: modelAssay.meaning,
      candidateId: candidate.id,
      inputHash: "a".repeat(64),
      model: "fixture-model",
      modelVersion: "1",
      verdict: assayVerdict.passed,
    };

    await verdicts.save(verdicts.create(judgment));
    await verdicts.save(verdicts.create({ ...judgment, modelVersion: "2" }));

    await expect(verdicts.save(verdicts.create(judgment))).rejects.toThrow(
      /model_verdicts_judgment/u,
    );
    await expect(verdicts.countBy({ candidateId: candidate.id })).resolves.toBe(
      2,
    );

    await database.repository(Candidate).delete({ id: candidate.id });

    await expect(verdicts.countBy({ candidateId: candidate.id })).resolves.toBe(
      0,
    );
  });
});
