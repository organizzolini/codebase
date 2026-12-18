import { beforeAll, describe, expect, it, vi } from "vitest";

import { Form, Lexeme, WordForm } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LexemeWordFormLoader } from "./lexeme-word-form.loader";
import { LexemeWordFormsService } from "./lexeme-word-forms.service";

/**
 * Builds a word-form link whose form belongs to the given lexeme.
 */
function link(id: string, lexemeId: string): WordForm {
  return Object.assign(new WordForm(), {
    form: Object.assign(new Form(), {
      lexeme: Object.assign(new Lexeme(), { id: lexemeId }),
    }),
    id,
  });
}

describe(LexemeWordFormLoader, () => {
  const findWordFormsByLexemeIds =
    vi.fn<LexemeWordFormsService["findWordFormsByLexemeIds"]>();
  let dataloader: LexemeWordFormLoader;

  beforeAll(async () => {
    ({ instance: dataloader } = await buildTestingModule(LexemeWordFormLoader, {
      providers: [
        {
          provide: LexemeWordFormsService,
          useValue: { findWordFormsByLexemeIds },
        },
      ],
    }));
  });

  it("resolves with its dependencies", () => {
    expect.hasAssertions();

    expect(dataloader).toBeInstanceOf(LexemeWordFormLoader);
  });

  it("loads every lexeme asked for in one query, each with its own links", async () => {
    expect.hasAssertions();

    findWordFormsByLexemeIds.mockResolvedValue([
      link("1", "rosa"),
      link("2", "sum"),
      link("3", "rosa"),
    ]);

    const [rosa, sum, none] = await Promise.all([
      dataloader.byLexemeId.load("rosa"),
      dataloader.byLexemeId.load("sum"),
      dataloader.byLexemeId.load("edo"),
    ]);

    expect(findWordFormsByLexemeIds).toHaveBeenCalledExactlyOnceWith([
      "rosa",
      "sum",
      "edo",
    ]);
    expect(rosa.map(({ id }) => id)).toStrictEqual(["1", "3"]);
    expect(sum.map(({ id }) => id)).toStrictEqual(["2"]);
    expect(none).toStrictEqual([]);
  });
});
