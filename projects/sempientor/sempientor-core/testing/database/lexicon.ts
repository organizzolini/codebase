import { IngestionService } from "../../src/modules/core/modules/ingestion/ingestion.service";
import { MorphemizeService } from "../../src/modules/core/modules/morphemize/morphemize.service";
import { writeLinesFile } from "../line-files";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Ingests lexicon lines, one JSON entry each, into the words and senses. */
export async function ingestLines(
  database: DatabaseTestingModule,
  lines: string[],
): Promise<void> {
  await database.module
    .get(IngestionService)
    .ingestFile(await writeLinesFile(lines));
}

/** Morphemizes the words of lexicon lines already ingested. */
export async function morphemizeLines(
  database: DatabaseTestingModule,
  lines: string[],
): Promise<void> {
  await database.module
    .get(MorphemizeService)
    .morphemizeFile(await writeLinesFile(lines));
}

/** The id of a sense by headword, part of speech and place among the word's senses, first etymology. */
export async function senseIdOf(
  database: DatabaseTestingModule,
  lemma: string,
  partOfSpeech: string,
  position: number,
): Promise<string> {
  const [row] = await database.dataSource.query<{ id: string }[]>(
    `select s.id from senses s join words w on w.id = s.word_id
      where w.lemma = $1 and w.part_of_speech = $2 and s.position = $3
      order by w.etymology_number limit 1`,
    [lemma, partOfSpeech, position],
  );

  return row?.id ?? "";
}

/** The ids of every sense, in id order. */
export async function senseIds(
  database: DatabaseTestingModule,
): Promise<string[]> {
  const rows = await database.dataSource.query<{ id: string }[]>(
    "select id from senses order by id",
  );

  return rows.map(({ id }) => id);
}
