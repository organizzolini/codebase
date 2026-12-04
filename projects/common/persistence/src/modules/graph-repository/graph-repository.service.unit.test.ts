import { createMock } from "@golevelup/ts-vitest";
import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphRepositoryService } from "./graph-repository.service";
import * as utilities from "./graph-repository.utilities";

import type { GraphRepository } from "./graph-repository.types";
import type { DataSource, ObjectLiteral } from "typeorm";

describe(GraphRepositoryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphRepositoryService);

    expect(instance).toBeInstanceOf(GraphRepositoryService);
  });

  it("builds the repository on the application's data source through createGraphRepository", async () => {
    const repository = createMock<GraphRepository<ObjectLiteral>>();
    const create = vi
      .spyOn(utilities, "createGraphRepository")
      .mockReturnValue(repository);
    const dataSource = createMock<DataSource>();
    const { instance } = await buildTestingModule(GraphRepositoryService, {
      providers: [{ provide: getDataSourceToken(), useValue: dataSource }],
    });

    expect(instance.create(Object)).toBe(repository);
    expect(create).toHaveBeenCalledExactlyOnceWith(dataSource, Object);
  });
});
