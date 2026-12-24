import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { Network } from "../../../testing/fixtures/graphs/generated/network.entities";
import { Pipeline } from "../../../testing/fixtures/graphs/generated/pipeline.entities";

import { GraphRepositoryError } from "./graph-repository.constants";
import { GraphRepository } from "./graph-repository.entities";

import type { EntityManager } from "typeorm";

/** A manager whose one entity has this name and these key columns. */
function managerOf(name: string, primaryColumns: object[]): EntityManager {
  return createMock<EntityManager>({
    dataSource: { getMetadata: () => ({ name, primaryColumns }) },
  });
}

describe(GraphRepository, () => {
  it("throws GraphRepositoryError for an entity with no directed edge", async () => {
    const repository = new GraphRepository("Plain", managerOf("Plain", [{}]));

    await expect(repository.findRoots()).rejects.toThrow(GraphRepositoryError);
  });

  it.each([
    ["no primary column", []],
    ["a composite key", [{ databaseName: "a" }, { databaseName: "b" }]],
  ])("throws GraphRepositoryError for a node with %s", (_name, columns) => {
    expect(
      () => new GraphRepository(Pipeline, managerOf("Pipeline", columns)),
    ).toThrow("needs exactly one numeric or text primary key");
  });

  it("throws GraphRepositoryError for an undirected graph", async () => {
    const repository = new GraphRepository(Network, managerOf("Network", [{}]));

    await expect(repository.findLeaves()).rejects.toThrow(
      "is an undirected @Graph",
    );
  });
});
