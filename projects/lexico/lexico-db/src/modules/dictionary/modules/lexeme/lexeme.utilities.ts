import { Text, Token } from "../../../literature/literature.entities";
import { WordLexeme } from "../word/word-lexeme.entities";
import { Word } from "../word/word.entities";

import { Lexeme } from "./lexeme.entities";

import type { EntityManager } from "typeorm";

// 🌎 Public Functions

/**
 * Recounts every lemma's library tokens, writing only changed rows; returns how many changed. Soft-deleted tokens, texts, words, and links are left out.
 */
export async function refreshLexemeFrequencies(
  manager: EntityManager,
): Promise<number> {
  const { dataSource } = manager;
  const lexemes = dataSource.getMetadata(Lexeme).tablePath;
  const links = dataSource.getMetadata(WordLexeme).tablePath;
  const texts = dataSource.getMetadata(Text).tablePath;
  const tokens = dataSource.getMetadata(Token).tablePath;
  const words = dataSource.getMetadata(Word).tablePath;
  const [row] = await manager.query<[{ changed: number }]>(
    `WITH spellings AS (
      SELECT token.word_id, count(*) AS occurrences
      FROM ${tokens} AS token
      LEFT JOIN ${texts} AS source_text ON source_text.id = token.text_id
      WHERE token.deleted_at IS NULL AND source_text.deleted_at IS NULL
      GROUP BY token.word_id
    ), counted AS (
      SELECT link.lexeme_id, sum(spellings.occurrences) AS frequency
      FROM spellings
      JOIN ${words} AS word ON word.id = spellings.word_id AND word.deleted_at IS NULL
      JOIN ${links} AS link ON link.word_id = word.id AND link.deleted_at IS NULL
      GROUP BY link.lexeme_id
    ), changed AS (
      UPDATE ${lexemes} AS lexeme
      SET frequency = coalesce(counted.frequency, 0)
      FROM ${lexemes} AS every_lexeme
      LEFT JOIN counted ON counted.lexeme_id = every_lexeme.id
      WHERE lexeme.id = every_lexeme.id
        AND lexeme.frequency <> coalesce(counted.frequency, 0)
      RETURNING 1
    )
    SELECT count(*)::integer AS changed FROM changed`,
  );
  return row.changed;
}

// 🔏 Private Functions
