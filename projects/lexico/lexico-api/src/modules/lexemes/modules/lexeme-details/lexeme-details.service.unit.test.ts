import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import {
  Lexeme,
  PrincipalPart,
  Pronunciation,
  Translation,
} from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  PrincipalPartType,
  PronunciationType,
  TranslationType,
} from "./lexeme-details.entities";
import { LexemeDetailsService } from "./lexeme-details.service";

describe(LexemeDetailsService, () => {
  const service = new LexemeDetailsService(new GraphqlServerService());

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexemeDetailsService, {
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(LexemeDetailsService);
  });

  it("maps principal parts, pronunciations, and translations without database-only fields", () => {
    expect.hasAssertions();

    const lexeme = new Lexeme();
    const part = service.toPrincipalPartType(
      Object.assign(new PrincipalPart(), {
        id: "part-1",
        lexeme,
        name: "nominative",
        text: ["rosa"],
      }),
    );
    const pronunciation = service.toPronunciationType(
      Object.assign(new Pronunciation(), {
        id: "pronunciation-1",
        lexeme,
        phonemes: null,
        phonemic: "/ˈro.sa/",
        phonetic: null,
        variant: "classical",
      }),
    );
    const translation = service.toTranslationType(
      Object.assign(new Translation("rose", lexeme), {
        id: "translation-1",
        translationFullTextSearch: "'rose':1",
      }),
    );

    expect(part).toBeInstanceOf(PrincipalPartType);
    expect(part).toMatchObject({
      id: "part-1",
      name: "nominative",
      text: ["rosa"],
    });
    expect(part).not.toHaveProperty("lexeme");

    expect(pronunciation).toBeInstanceOf(PronunciationType);
    expect(pronunciation).toMatchObject({
      id: "pronunciation-1",
      phonemic: "/ˈro.sa/",
      variant: "classical",
    });
    expect(pronunciation).not.toHaveProperty("lexeme");

    expect(translation).toBeInstanceOf(TranslationType);
    expect(translation).toMatchObject({ data: "rose", id: "translation-1" });
    expect(translation).not.toHaveProperty("lexeme");
    expect(translation).not.toHaveProperty("translationFullTextSearch");
  });
});
