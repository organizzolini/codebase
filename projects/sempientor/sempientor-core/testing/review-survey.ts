import type { DataSource } from "@codebase/sempientor-db";

/** Adds the verb `sing`, the real stem discovery strips `singer` to, so `-er` selects verbs. */
export async function addSingWord(dataSource: DataSource): Promise<void> {
  await dataSource.query(
    `insert into words (language, lemma, part_of_speech, etymology_number)
     values ('en', 'sing', 'verb', 0) on conflict do nothing`,
  );
}
