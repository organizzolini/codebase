import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Meander } from "../meander/meander.entities";

import { MeanderawDatabasePatternsService } from "./meanderaw-database-patterns.service";

import type { Repository } from "typeorm";

describe(MeanderawDatabasePatternsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MeanderawDatabasePatternsService,
      {
        providers: [
          {
            provide: getRepositoryToken(Meander),
            useValue: createMock<Repository<Meander>>(),
          },
        ],
      },
    );

    expect(instance).toBeInstanceOf(MeanderawDatabasePatternsService);
  });
});
