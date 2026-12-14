import type { DataSource } from "@codebase/sempientor-db";

/** One morpheme of a seeded reading, with an optional applied sense. */
export interface SeededPart {
  readonly morphemeId: string;
  readonly senseId?: null | string;
}

/** A reading to seed, with the flags, scores and review it starts with. */
export interface SeededReading {
  readonly breaksSpelling?: boolean;
  readonly definition?: null | string;
  readonly form: string;
  readonly judgeRating?: number;
  readonly meaningVerdict?: "failed" | "passed" | null;
  readonly newSense?: boolean;
  readonly partOfSpeechMatches?: boolean;
  readonly parts: readonly SeededPart[];
  readonly reviewDecision?: "approved" | "rejected" | null;
  readonly score?: number;
  readonly surveyId: string;
  readonly wordId?: null | string;
}

/** Inserts a morpheme spelling and returns its id. */
export async function seedMorpheme(
  dataSource: DataSource,
  form: string,
  kind: "prefix" | "root" | "suffix",
): Promise<string> {
  const [row] = await dataSource.query<{ id: string }[]>(
    `insert into morpheme_forms (form, kind, language, in_wiktionary, word_count)
     values ($1, $2, 'en', true, 0) returning id`,
    [form, kind],
  );

  return row?.id ?? "";
}

/** Inserts a reading and its parts in word order; returns the reading's id. */
export async function seedReading(
  dataSource: DataSource,
  reading: SeededReading,
): Promise<string> {
  const partsKey = reading.parts
    .map(({ morphemeId, senseId }) => `${morphemeId}:${senseId ?? ""}`)
    .join("|");
  const [row] = await dataSource.query<{ id: string }[]>(
    `insert into coinage_readings (
       survey_id, form, parts_key, definition, breaks_spelling, word_id,
       new_sense, part_of_speech_matches, score, judge_rating,
       meaning_verdict, review_decision)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     returning id`,
    [
      reading.surveyId,
      reading.form,
      partsKey,
      reading.definition ?? null,
      reading.breaksSpelling ?? false,
      reading.wordId ?? null,
      reading.newSense ?? false,
      reading.partOfSpeechMatches ?? false,
      reading.score ?? 0,
      reading.judgeRating ?? 0.5,
      reading.meaningVerdict ?? null,
      reading.reviewDecision ?? null,
    ],
  );
  const id = row?.id ?? "";

  for (const [position, part] of reading.parts.entries()) {
    await dataSource.query(
      `insert into coinage_reading_parts (coinage_id, position, morpheme_id, sense_id)
       values ($1, $2, $3, $4)`,
      [id, position, part.morphemeId, part.senseId ?? null],
    );
  }

  return id;
}

/** Inserts a survey of the morphological kind; each seed is a distinct survey. */
export async function seedSurvey(
  dataSource: DataSource,
  seed: string,
): Promise<string> {
  const [row] = await dataSource.query<{ id: string }[]>(
    `insert into surveys (kind, parameters) values ('morphological', $1::jsonb) returning id`,
    [JSON.stringify({ seed })],
  );

  return row?.id ?? "";
}

/** Inserts a dictionary word and returns its id. */
export async function seedWord(
  dataSource: DataSource,
  lemma: string,
): Promise<string> {
  const [row] = await dataSource.query<{ id: string }[]>(
    `insert into words (language, lemma, part_of_speech, etymology_number)
     values ('en', $1, 'noun', 0) returning id`,
    [lemma],
  );

  return row?.id ?? "";
}
