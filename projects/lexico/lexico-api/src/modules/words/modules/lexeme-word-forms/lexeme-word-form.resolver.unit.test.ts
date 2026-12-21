import { beforeAll, describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { NominalForm, Word, WordForm } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";
import { FormsService } from "../../../lexemes/modules/forms/forms.service";
import { LexemeType } from "../../../lexemes/modules/lexeme-queries/lexeme-queries.entities";

import { LexemeWordFormLoader } from "./lexeme-word-form.loader";
import { LexemeWordFormResolver } from "./lexeme-word-form.resolver";
import { LexemeWordFormsService } from "./lexeme-word-forms.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

describe(LexemeWordFormResolver, () => {
  const load = vi.fn<(lexemeId: string) => Promise<WordForm[]>>();
  let resolver: LexemeWordFormResolver;

  const options = {
    providers: [
      GraphqlServerService,
      {
        provide: LexemeWordFormsService,
        useValue: new LexemeWordFormsService(
          createRepositoryMock<WordForm>(),
          new FormsService(),
        ),
      },
      { provide: LexemeWordFormLoader, useValue: { byLexemeId: { load } } },
    ],
  } satisfies TestingModuleOptions;

  beforeAll(async () => {
    ({ instance: resolver } = await buildTestingModule(
      LexemeWordFormResolver,
      options,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LexemeWordFormResolver,
      options,
    );

    expect(instance).toBeInstanceOf(LexemeWordFormResolver);
  });

  it("exposes each link as a form and the word written for it", async () => {
    expect.hasAssertions();

    const link = new WordForm();
    link.id = "link-1";
    link.form = new NominalForm();
    link.word = new Word();
    link.word.data = "rosae";
    load.mockResolvedValue([link]);

    const wordForms = await resolver.wordForms(
      Object.assign(new LexemeType(), {
        id: "lexeme-1",
      }),
    );

    expect(load).toHaveBeenCalledWith("lexeme-1");
    expect(wordForms.edges).toHaveLength(1);
    expect(wordForms.edges[0]?.node).toMatchObject({
      id: "link-1",
      word: "rosae",
    });
  });
});
