import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { Network } from "../../../testing/fixtures/graphs/generated/network.entities";
import { Pipeline } from "../../../testing/fixtures/graphs/generated/pipeline.entities";
import { PluralSnakeNamingStrategy } from "../postgresql/postgresql.constants";
import {
  generatedEdgeOf,
  withGeneratedEdges,
} from "../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";

import { GraphRepositoryError } from "./graph-repository.constants";
import { GraphRepository } from "./graph-repository.entities";

import type { EntityManager } from "typeorm";

class MetadataDataSource extends DataSource {
  async build(): Promise<void> {
    await this.buildMetadatas();
  }
}

/** A manager whose one entity has this name and these key columns. */
function managerOf(name: string, primaryColumns: object[]): EntityManager {
  return createMock<EntityManager>({
    dataSource: { getMetadata: () => ({ name, primaryColumns }) },
  });
}

describe(GraphRepository, () => {
  it("throws GraphRepositoryError for an entity with no directed edge", () => {
    expect(() => new GraphRepository("Plain", managerOf("Plain", []))).toThrow(
      GraphRepositoryError,
    );
  });

  it.each([
    ["no primary column", []],
    ["a composite key", [{ databaseName: "a" }, { databaseName: "b" }]],
  ])("throws GraphRepositoryError for a node with %s", (_name, columns) => {
    expect(
      () => new GraphRepository(Pipeline, managerOf("Pipeline", columns)),
    ).toThrow("needs exactly one numeric or text primary key");
  });

  it("throws GraphRepositoryError for an undirected graph", () => {
    expect(
      () => new GraphRepository(Network, managerOf("Network", [{}])),
    ).toThrow("is an undirected @Graph");
  });

  it("reads no children from edge rows that name no target", async () => {
    const dataSource = new MetadataDataSource({
      entities: withGeneratedEdges([Pipeline]),
      namingStrategy: new PluralSnakeNamingStrategy(),
      type: "postgres",
    });
    await dataSource.build();
    const edge = generatedEdgeOf(Pipeline)?.edge;
    if (edge === undefined) throw new Error("Pipeline has no generated edge.");
    vi.spyOn(dataSource.getRepository(edge), "find").mockResolvedValue([
      { sourceNode: "a" },
    ]);

    const repository = new GraphRepository(Pipeline, dataSource.manager);

    await expect(repository.getChildren("a")).resolves.toStrictEqual([]);
  });
});
