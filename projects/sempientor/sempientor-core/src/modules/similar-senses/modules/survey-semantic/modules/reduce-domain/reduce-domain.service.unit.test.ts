import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SimilarSensesService } from "../../../../similar-senses.service";

import { PlaceAxesService } from "./modules/place-axes/place-axes.service";
import { ProbeExpressionsService } from "./modules/probe-points/modules/probe-expressions/probe-expressions.service";
import { ProbePointsService } from "./modules/probe-points/probe-points.service";
import { ReduceDomainService } from "./reduce-domain.service";

describe(ReduceDomainService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReduceDomainService, {
      mocks: [DataSource, ProbePointsService, SimilarSensesService],
      providers: [PlaceAxesService, ProbeExpressionsService],
    });

    expect(instance).toBeInstanceOf(ReduceDomainService);
  });
});
