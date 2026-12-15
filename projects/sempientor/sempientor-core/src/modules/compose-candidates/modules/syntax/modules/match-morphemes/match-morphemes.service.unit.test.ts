import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EmbedSensesService } from "../../../../../embed-senses/embed-senses.service";
import { MODEL } from "../../../../../model/model.constants";
import { SimilarSensesService } from "../../../similar-senses/similar-senses.service";

import { MatchMorphemesService } from "./match-morphemes.service";

import type { Model } from "../../../../../model/model.types";

describe(MatchMorphemesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MatchMorphemesService, {
      mocks: [DataSource, EmbedSensesService, SimilarSensesService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(MatchMorphemesService);
  });
});
