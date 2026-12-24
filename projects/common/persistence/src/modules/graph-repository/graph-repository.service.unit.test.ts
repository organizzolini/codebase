import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Network } from "../../../testing/fixtures/graphs/generated/network.entities";
import { Pipeline } from "../../../testing/fixtures/graphs/generated/pipeline.entities";
import { PluralSnakeNamingStrategy } from "../postgresql/postgresql.constants";
import {
  generatedEdgeOf,
  withGeneratedEdges,
} from "../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";

import { GraphRepositoryError } from "./graph-repository.constants";
import { GraphRepositoryService } from "./graph-repository.service";
import { GraphTreesModule } from "./modules/graph-trees/graph-trees.module";
import { GraphTreesService } from "./modules/graph-trees/graph-trees.service";
import { GraphWalksModule } from "./modules/graph-walks/graph-walks.module";
import { GraphWalksService } from "./modules/graph-walks/graph-walks.service";

class MetadataDataSource extends DataSource {
  async build(): Promise<void> {
    await this.buildMetadatas();
  }
}

/** The service over its real walks and trees. */
async function build(): Promise<GraphRepositoryService> {
  const { instance } = await buildTestingModule(GraphRepositoryService, {
    imports: [GraphTreesModule, GraphWalksModule],
  });

  return instance;
}

describe(GraphRepositoryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphRepositoryService, {
      mocks: [GraphTreesService, GraphWalksService],
    });

    expect(instance).toBeInstanceOf(GraphRepositoryService);
  });

  it("throws GraphRepositoryError for an entity with no directed edge", async () => {
    const graphs = await build();
    const dataSource = createMock<DataSource>({
      getRepository: () => ({ metadata: { name: "Plain" } }),
    });

    expect(() => graphs.create(dataSource, "Plain")).toThrow(
      GraphRepositoryError,
    );
  });

  it.each([
    ["no primary column", []],
    ["a composite key", [{ databaseName: "a" }, { databaseName: "b" }]],
  ])(
    "throws GraphRepositoryError for a node with %s",
    async (_name, columns) => {
      const graphs = await build();
      const dataSource = createMock<DataSource>({
        getRepository: () => ({
          manager: { dataSource: {} },
          metadata: { name: "Network", primaryColumns: columns },
        }),
      });

      expect(() => graphs.create(dataSource, Network)).toThrow(
        GraphRepositoryError,
      );
    },
  );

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

    const graphs = await build();
    const repository = graphs.create(dataSource, Pipeline);

    await expect(repository.getChildren("a")).resolves.toStrictEqual([]);
  });
});
