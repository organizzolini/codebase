/* cspell:words rosae rosarum */

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { NominalForm, Word, WordForm, WordLexeme } from "@codebase/lexico-db";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startLexicoDatabaseTestingModule,
} from "../../../../../testing/database";
import {
  type SeededWordLookups,
  seedWordLookups,
} from "../../../../../testing/word-lookups";
import { FormsService } from "../../../lexemes/modules/forms/forms.service";

import { WordFormsService } from "./word-forms.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const UNKNOWN_WORD_ID = "00000000-0000-7000-8000-000000000000";

/**
 * Finds word-form links in a real `lexico_testing` database, so the join from
 * a lexeme's forms to the words written for them is run by Postgres.
 */
describe("word forms service integration suite", () => {
  let database: DatabaseTestingModule;
  let service: WordFormsService;
  let seeded: SeededWordLookups;

  beforeAll(async () => {
    database = await startLexicoDatabaseTestingModule([
      Word,
      WordForm,
      WordLexeme,
    ]);
    service = new WordFormsService(
      database.repository(WordForm),
      new FormsService(),
      new GraphqlServerService(),
    );
    seeded = await seedWordLookups(database.repository);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  describe("word forms by lexeme", () => {
    it("finds the word behind each form of a lexeme", async () => {
      expect.hasAssertions();

      const wordForms = await service.findWordFormsByLexemeIds([
        seeded.rosa.id,
      ]);

      expect(
        wordForms.map(({ form, word }) =>
          form instanceof NominalForm
            ? `${word.data} ${form.case} ${form.number}`
            : word.data,
        ),
      ).toStrictEqual([
        "rosae genitive singular",
        "rosae dative singular",
        "rosae nominative plural",
      ]);
    });

    it("leaves out a form whose only word was soft-deleted", async () => {
      expect.hasAssertions();

      const wordForms = await service.findWordFormsByLexemeIds([
        seeded.rosa.id,
      ]);

      expect(wordForms.map(({ word }) => word.data)).not.toContain("rosarum");
    });

    it("carries each form's lexeme id so a batch can be split back apart", async () => {
      expect.hasAssertions();

      const wordForms = await service.findWordFormsByLexemeIds([
        seeded.sum.id,
        seeded.edo.id,
        seeded.rosa.id,
      ]);

      expect(
        [...new Set(wordForms.map(({ form }) => form.lexeme.id))].toSorted(),
      ).toStrictEqual(
        [seeded.edo.id, seeded.rosa.id, seeded.sum.id].toSorted(),
      );
    });

    it("finds nothing for an unknown lexeme or for no lexemes", async () => {
      expect.hasAssertions();

      await expect(
        service.findWordFormsByLexemeIds([UNKNOWN_WORD_ID]),
      ).resolves.toStrictEqual([]);
      await expect(service.findWordFormsByLexemeIds([])).resolves.toStrictEqual(
        [],
      );
    });
  });
});
