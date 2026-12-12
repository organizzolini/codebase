import { createMock } from "@golevelup/ts-vitest";
import {
  GraphQLSchemaBuilderModule,
  GraphQLSchemaFactory,
} from "@nestjs/graphql";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Lexeme } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../testing/mocks";

import { ORPHANED_GRAPHQL_TYPES } from "./lexemes.constants";
import { LexemesResolver } from "./lexemes.resolver";
import { LexemesService } from "./lexemes.service";
import { FormsService } from "./modules/forms/forms.service";
import { InflectionsService } from "./modules/inflections/inflections.service";
import { LexemeArguments } from "./modules/lexeme-queries/lexeme-arguments.entities";
import { LexemeType } from "./modules/lexeme-queries/lexeme.entities";
import { LexemesArguments } from "./modules/lexeme-queries/lexemes-arguments.entities";

describe(LexemesResolver, () => {
  const mapper = new LexemesService(
    createRepositoryMock<Lexeme>(),
    new FormsService(),
    new InflectionsService(),
    new GraphqlServerService(),
  );

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexemesResolver, {
      mocks: [LexemesService],
    });

    expect(instance).toBeInstanceOf(LexemesResolver);
  });

  it("resolves single lexeme by id using lexemes service", async () => {
    expect.hasAssertions();

    const mockLexeme = new Lexeme();
    mockLexeme.id = "lex-1";
    mockLexeme.lemma = "amō";

    const mockService = createMock<LexemesService>({
      findById: vi
        .fn<LexemesService["findById"]>()
        .mockResolvedValue(mockLexeme),
      toLexemeType: (lexeme) => mapper.toLexemeType(lexeme),
    });

    const resolver = new LexemesResolver(mockService);
    const result = await resolver.lexeme(
      Object.assign(new LexemeArguments(), { id: "lex-1" }),
    );

    expect(mockService.findById).toHaveBeenCalledWith("lex-1");
    expect(result).toBeInstanceOf(LexemeType);
    expect(result).toMatchObject({ id: "lex-1", lemma: "amō" });
  });

  it("resolves multiple lexemes by ids using lexemes service", async () => {
    expect.hasAssertions();

    const mockLexeme1 = new Lexeme();
    mockLexeme1.id = "lex-1";
    const mockLexeme2 = new Lexeme();
    mockLexeme2.id = "lex-2";

    const mockService = createMock<LexemesService>({
      findByIds: vi
        .fn<LexemesService["findByIds"]>()
        .mockResolvedValue([mockLexeme1, mockLexeme2]),
      toLexemeType: (lexeme) => mapper.toLexemeType(lexeme),
    });

    const resolver = new LexemesResolver(mockService);
    const result = await resolver.lexemes(
      Object.assign(new LexemesArguments(), { ids: ["lex-1", "lex-2"] }),
    );

    expect(mockService.findByIds).toHaveBeenCalledWith(["lex-1", "lex-2"]);
    expect(result).toStrictEqual([
      expect.any(LexemeType),
      expect.any(LexemeType),
    ]);
    expect(result.map((lexeme) => lexeme.id)).toStrictEqual(["lex-1", "lex-2"]);
  });

  it("generates schema including lexeme and lexemes queries", async () => {
    expect.hasAssertions();

    const { module } = await buildTestingModule(LexemesResolver, {
      imports: [GraphQLSchemaBuilderModule],
      mocks: [LexemesService],
    });

    const schemaFactory = module.get(GraphQLSchemaFactory);
    const schema = await schemaFactory.create([LexemesResolver], {
      orphanedTypes: [...ORPHANED_GRAPHQL_TYPES],
    });

    expect(schema).toBeDefined();
    expect(schema.getQueryType()?.getFields()["lexeme"]).toBeDefined();
    expect(schema.getQueryType()?.getFields()["lexemes"]).toBeDefined();
  });
});
