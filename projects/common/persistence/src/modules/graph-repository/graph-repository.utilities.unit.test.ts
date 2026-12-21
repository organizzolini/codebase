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
import { createGraphRepository } from "./graph-repository.utilities";

class MetadataDataSource extends DataSource {
  async build(): Promise<void> {
    await this.buildMetadatas();
  }
}

describe(createGraphRepository, () => {
  it("throws GraphRepositoryError for an entity with no directed edge", () => {
    const dataSource = createMock<DataSource>({
      getRepository: () => ({ metadata: { name: "Plain" } }),
    });

    expect(() => createGraphRepository(dataSource, "Plain")).toThrow(
      GraphRepositoryError,
    );
  });

  it.each([
    ["no primary column", []],
    ["a composite key", [{ databaseName: "a" }, { databaseName: "b" }]],
  ])("throws GraphRepositoryError for a node with %s", (_name, columns) => {
    const dataSource = createMock<DataSource>({
      getRepository: () => ({
        manager: { dataSource: {} },
        metadata: { name: "Network", primaryColumns: columns },
      }),
    });

    expect(() => createGraphRepository(dataSource, Network)).toThrow(
      GraphRepositoryError,
    );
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

    const repository = createGraphRepository(dataSource, Pipeline);

    await expect(repository.getChildren("a")).resolves.toStrictEqual([]);
  });
});
