import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LexemesService } from "../../../../../lexemes/lexemes.service";
import { AttributesService } from "../../../attributes/attributes.service";
import { DictionaryErrorsService } from "../../../dictionary-requests/modules/dictionary-errors/dictionary-errors.service";

import { DictionarySelectionService } from "./dictionary-selection.service";

describe(DictionarySelectionService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionarySelectionService, {
      providers: [
        AttributesService,
        DictionaryErrorsService,
        { provide: ConfigService, useValue: new ConfigService({}) },
        { provide: LexemesService, useValue: createMock<LexemesService>() },
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createMock<Repository<Lexeme>>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(DictionarySelectionService);
  });
});
