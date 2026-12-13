import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ClusterAffixSensesService } from "../cluster-affix-senses/cluster-affix-senses.service";
import { GraphRunsService } from "../graph-runs/graph-runs.service";
import { MODEL } from "../model/model.constants";

import { InduceDefinitionsService } from "./induce-definitions.service";

import type { Model } from "../model/model.types";

describe(InduceDefinitionsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InduceDefinitionsService, {
      mocks: [DataSource, GraphRunsService, ClusterAffixSensesService],
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(InduceDefinitionsService);
  });
});
