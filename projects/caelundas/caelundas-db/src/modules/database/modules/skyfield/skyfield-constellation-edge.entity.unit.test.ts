import { DataSource } from "typeorm";
import { describe, expect, it } from "vitest";

import { getGraphEdgeMetadata } from "@codebase/persistence";

import { databaseDataSource } from "../../data-source.constants";

import { SkyfieldConstellationEdge } from "./skyfield-constellation-edge.entity";
import { SkyfieldConstellation } from "./skyfield-constellation.entity";
import { SkyfieldStar } from "./skyfield-star.entity";

import type { EntityMetadata, ValueTransformer } from "typeorm";

class MetadataDataSource extends DataSource {
  async build(): Promise<void> {
    await this.buildMetadatas();
  }
}

/** The metadata of the edge entity, built as the shared data source builds it. */
async function buildEdge(): Promise<{
  dataSource: MetadataDataSource;
  edge: EntityMetadata;
}> {
  const dataSource = new MetadataDataSource({
    ...databaseDataSource.options,
  });
  await dataSource.build();
  return {
    dataSource,
    edge: dataSource.getMetadata(SkyfieldConstellationEdge),
  };
}

describe(SkyfieldConstellationEdge, () => {
  it("maps the constellation_edges table, keyed by the constellation and both stars, typed as theirs", async () => {
    const { edge } = await buildEdge();

    expect(edge.tableName).toBe("skyfield_constellation_edges");
    expect(
      edge.columns.map(({ databaseName, isPrimary, type }) => [
        databaseName,
        type,
        isPrimary,
      ]),
    ).toStrictEqual([
      ["constellation_id", "text", true],
      ["source_node", "bigint", true],
      ["target_node", "bigint", true],
    ]);
  });

  it("reads the star numbers back as numbers, as SkyfieldStar.hipparcosNumber does", async () => {
    const { dataSource, edge } = await buildEdge();
    const read = (
      column: EntityMetadata["columns"][number] | undefined,
    ): unknown[] =>
      [column?.transformer]
        .flat()
        .map((transformer: undefined | ValueTransformer): unknown =>
          transformer?.from("54061"),
        );

    expect(read(edge.findColumnWithPropertyName("sourceNode"))).toStrictEqual([
      54_061,
    ]);
    expect(
      read(
        dataSource
          .getMetadata(SkyfieldStar)
          .findColumnWithPropertyName("hipparcosNumber"),
      ),
    ).toStrictEqual([54_061]);
  });

  it("indexes each star and deletes the edge with its constellation or either star", async () => {
    const { edge } = await buildEdge();

    expect(edge.indices.map(({ name }) => name).toSorted()).toStrictEqual([
      "skyfield_constellation_edges_source_node",
      "skyfield_constellation_edges_target_node",
    ]);
    expect(
      edge.foreignKeys.map(({ columnNames, onDelete, referencedTablePath }) => [
        columnNames,
        referencedTablePath,
        onDelete,
      ]),
    ).toStrictEqual([
      [["constellation_id"], "caelundas.skyfield_constellations", "CASCADE"],
      [["source_node"], "caelundas.skyfield_stars", "CASCADE"],
      [["target_node"], "caelundas.skyfield_stars", "CASCADE"],
    ]);
  });

  it("is reached from its constellation, saved with it, and from a star's two ends", async () => {
    const { dataSource } = await buildEdge();
    const reverse = (
      entity: typeof SkyfieldConstellation | typeof SkyfieldStar,
    ): string[] =>
      dataSource
        .getMetadata(entity)
        .oneToManyRelations.map(
          ({ inverseSidePropertyPath, isCascadeInsert, propertyName }) =>
            `${propertyName}.${inverseSidePropertyPath}:${String(isCascadeInsert)}`,
        );

    expect(reverse(SkyfieldConstellation)).toStrictEqual([
      "edges.constellation:true",
    ]);
    expect(reverse(SkyfieldStar)).toStrictEqual([
      "incomingEdges.target:false",
      "outgoingEdges.source:false",
    ]);
  });

  it("is an undirected graph of stars, whose edges carry the designation as label", () => {
    expect(getGraphEdgeMetadata(SkyfieldConstellationEdge)).toStrictEqual({
      directed: false,
      kind: "graph",
      labelColumn: "constellationId",
      sourceColumn: "sourceNode",
      targetColumn: "targetNode",
    });
  });
});
