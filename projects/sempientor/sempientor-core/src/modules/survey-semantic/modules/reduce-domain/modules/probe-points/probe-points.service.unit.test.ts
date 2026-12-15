import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SimilarSensesService } from "../../../../../compose-candidates/modules/similar-senses/similar-senses.service";
import { MODEL } from "../../../../../model/model.constants";

import { ProbePointsService } from "./probe-points.service";

import type { Model } from "../../../../../model/model.types";

describe(ProbePointsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProbePointsService, {
      mocks: [DataSource, SimilarSensesService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(ProbePointsService);
  });
});
