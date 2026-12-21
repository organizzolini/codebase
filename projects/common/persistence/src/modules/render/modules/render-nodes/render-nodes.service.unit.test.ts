import { DataSource, Entity, PrimaryColumn } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Network } from "../../../../../testing/fixtures/graphs/generated/network.entities";
import { Station } from "../../../../../testing/fixtures/graphs/generated/station.entities";
import { PluralSnakeNamingStrategy } from "../../../postgresql/postgresql.constants";
import { withGeneratedEdges } from "../render-entities/modules/render-entities-generated/render-entities-generated.utilities";
import { GraphLabel } from "../render-entities/render-entities.utilities";
import { RenderOptionsSqlService } from "../render-options/modules/render-options-sql/render-options-sql.service";

import { RenderNodesService } from "./render-nodes.service";

import type { GraphEntity } from "../render-entities/render-entities.types";
import type { GraphModel } from "../render-mermaid/render-mermaid.types";

class MetadataDataSource extends DataSource {
  async build(): Promise<void> {
    await this.buildMetadatas();
  }
}

@Entity({ name: "mislabelled" })
class Mislabelled {
  @PrimaryColumn({ type: "text" })
  code!: string;

  @GraphLabel()
  missing!: string;
}

/** A data source whose metadata is built for `entities` and their generated edges, never connected. */
async function metadataOf(
  entities: readonly GraphEntity[],
  schema?: string,
): Promise<MetadataDataSource> {
  const dataSource = new MetadataDataSource({
    entities: withGeneratedEdges(entities),
    namingStrategy: new PluralSnakeNamingStrategy(),
    type: "postgres",
    ...(schema === undefined ? {} : { schema }),
  });
  await dataSource.build();
  return dataSource;
}

/** One network's two lines, and a truncation node. */
const GRAPH: GraphModel = {
  directed: false,
  edges: [
    { label: "N1", source: "1", target: "2" },
    { label: "N1", source: "2", target: "3" },
    { source: "3", target: "…" },
  ],
  nodes: [
    { id: "1", label: "1", marker: "root" },
    { id: "2", label: "2" },
    { id: "3", label: "3" },
    { id: "…", label: "… 4 more", marker: "truncation" },
  ],
  warnings: ["kept"],
};

describe(RenderNodesService, () => {
  const service = new RenderNodesService(new RenderOptionsSqlService());

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderNodesService, {
      providers: [RenderOptionsSqlService],
    });

    expect(instance).toBeInstanceOf(RenderNodesService);
  });

  it("asks for the label column of the ids, in the entity's schema, and drops a NULL label", async () => {
    const dataSource = await metadataOf([Network, Station], "fixture");
    const query = vi.spyOn(dataSource, "query").mockResolvedValue([
      { id: "1", label: "Alpha" },
      { id: "2", label: null },
    ]);

    const labels = await new RenderNodesService(
      new RenderOptionsSqlService(),
    ).labels(dataSource, dataSource.getMetadata(Station), ["1", "2"]);

    expect(query).toHaveBeenCalledExactlyOnceWith(
      'SELECT t."number"::text AS "id", t."title"::text AS "label" FROM "fixture"."stations" t WHERE t."number"::text = ANY($1::text[])',
      [["1", "2"]],
    );
    expect([...labels]).toStrictEqual([["1", "Alpha"]]);
  });

  it("leaves the schema off the label query when the entity names none", async () => {
    const dataSource = await metadataOf([Network, Station]);
    const query = vi.spyOn(dataSource, "query").mockResolvedValue([]);

    await new RenderNodesService(new RenderOptionsSqlService()).labels(
      dataSource,
      dataSource.getMetadata(Station),
      ["1"],
    );

    expect(query).toHaveBeenCalledExactlyOnceWith(
      'SELECT t."number"::text AS "id", t."title"::text AS "label" FROM "stations" t WHERE t."number"::text = ANY($1::text[])',
      [["1"]],
    );
  });

  it("reads no labels for an entity with no label column, and never queries", async () => {
    const dataSource = await metadataOf([Network, Station]);
    const query = vi.spyOn(dataSource, "query");
    const edge = withGeneratedEdges([Network]).find(
      ({ name }) => name === "NetworkLine",
    );

    const labels = await new RenderNodesService(
      new RenderOptionsSqlService(),
    ).labels(dataSource, dataSource.getMetadata(edge ?? Network), ["1"]);

    expect(labels.size).toBe(0);
    expect(query).not.toHaveBeenCalled();
  });

  it("names the entity whose label property is no column", async () => {
    const dataSource = await metadataOf([Mislabelled]);

    await expect(
      new RenderNodesService(new RenderOptionsSqlService()).labels(
        dataSource,
        dataSource.getMetadata(Mislabelled),
        ["a"],
      ),
    ).rejects.toThrow(
      "Mislabelled marks missing with @GraphLabel, but missing is not a column of Mislabelled; columns are code",
    );
  });

  describe("reading what a graph is relabelled from", () => {
    it("lists each distinct edge label once, and each node but a truncation node", () => {
      expect(service.edgeLabels(GRAPH)).toStrictEqual(["N1"]);
      expect(service.nodeIds(GRAPH)).toStrictEqual(["1", "2", "3"]);
    });

    it("reads nothing from a graph with no labelled edge and no node", () => {
      const empty: GraphModel = {
        directed: true,
        edges: [{ source: "a", target: "b" }],
        nodes: [],
        warnings: [],
      };

      expect(service.edgeLabels(empty)).toStrictEqual([]);
      expect(service.nodeIds(empty)).toStrictEqual([]);
    });
  });

  describe("relabelGraph", () => {
    it("gives each node its label and each edge the title of its graph", () => {
      const relabelled = service.relabelGraph(GRAPH, {
        nodes: new Map([
          ["1", "Alpha"],
          ["3", "Gamma"],
        ]),
        titles: new Map([["N1", "North line"]]),
      });

      expect(relabelled.nodes.map(({ label }) => label)).toStrictEqual([
        "Alpha",
        "2",
        "Gamma",
        "… 4 more",
      ]);
      expect(relabelled.edges.map(({ label }) => label)).toStrictEqual([
        "North line",
        "North line",
        undefined,
      ]);
    });

    it("keeps markers, ids, direction, and warnings, and never relabels a truncation node", () => {
      const relabelled = service.relabelGraph(GRAPH, {
        nodes: new Map([["…", "Not a row"]]),
        titles: new Map(),
      });

      expect(relabelled).toStrictEqual(GRAPH);
    });

    it("keeps the label of an edge whose graph has no title", () => {
      const relabelled = service.relabelGraph(GRAPH, {
        nodes: new Map(),
        titles: new Map([["other", "Elsewhere"]]),
      });

      expect(relabelled.edges.map(({ label }) => label)).toStrictEqual([
        "N1",
        "N1",
        undefined,
      ]);
    });
  });
});
