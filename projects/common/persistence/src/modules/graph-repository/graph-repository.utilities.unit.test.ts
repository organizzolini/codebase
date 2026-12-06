import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { GraphRepositoryError } from "./graph-repository.constants";
import { createGraphRepository } from "./graph-repository.utilities";

import type { DataSource } from "typeorm";

describe(createGraphRepository, () => {
  it("throws GraphRepositoryError for an entity with no directed edge", () => {
    const dataSource = createMock<DataSource>({
      getRepository: () => ({ metadata: { name: "Plain" } }),
    });

    expect(() => createGraphRepository(dataSource, "Plain")).toThrow(
      GraphRepositoryError,
    );
  });
});
