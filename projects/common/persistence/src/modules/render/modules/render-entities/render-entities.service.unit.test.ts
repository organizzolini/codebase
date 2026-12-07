import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Widget } from "../../../../../testing/fixtures/widget.entities";
import { PluralSnakeNamingStrategy } from "../../../postgresql/postgresql.constants";
import { RenderOptionsColumnsService } from "../render-options/modules/render-options-columns/render-options-columns.service";
import { RenderOptionsSqlService } from "../render-options/modules/render-options-sql/render-options-sql.service";

import { RenderEntitiesEdgeError } from "./render-entities.constants";
import { RenderEntitiesService } from "./render-entities.service";
import {
  DirectedAcyclicGraph,
  Graph,
  GraphSource,
  GraphTarget,
} from "./render-entities.utilities";

import type { GraphEntity } from "./render-entities.types";

@DirectedAcyclicGraph()
@Graph()
class BothLink {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@Graph({ directed: false })
class GraphEdgeLink {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@Graph()
class GraphLink {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@DirectedAcyclicGraph()
class StepLink {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@DirectedAcyclicGraph()
class TaskLink {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

const NAMING = new PluralSnakeNamingStrategy();
const GLOBS = ["src/**/*.entity.ts"];
const ALL = [TaskLink, StepLink, GraphLink];

describe(RenderEntitiesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderEntitiesService, {
      providers: [RenderOptionsColumnsService, RenderOptionsSqlService],
    });

    expect(instance).toBeInstanceOf(RenderEntitiesService);
  });

  describe("pickEdge", () => {
    /** A pick over `entities`, as the directed acyclic graph command makes it. */
    async function directedAcyclicGraphPick(
      entities: readonly GraphEntity[],
      table?: string,
    ): Promise<GraphEntity> {
      const { instance } = await buildTestingModule(RenderEntitiesService, {
        providers: [RenderOptionsColumnsService, RenderOptionsSqlService],
      });

      return instance.pickEdge({
        command: "render-directed-acyclic-graph-data",
        entities,
        globs: GLOBS,
        kinds: ["directed-acyclic-graph"],
        namingStrategy: NAMING,
        table,
      });
    }

    it("throws when a decorated entity declares both kinds", async () => {
      await expect(directedAcyclicGraphPick([BothLink])).rejects.toThrow(
        RenderEntitiesEdgeError,
      );
    });

    it("picks the only @DirectedAcyclicGraph entity", async () => {
      await expect(directedAcyclicGraphPick([TaskLink])).resolves.toBe(
        TaskLink,
      );
    });

    it("picks the @DirectedAcyclicGraph entity when a @Graph entity is also found", async () => {
      await expect(
        directedAcyclicGraphPick([GraphLink, TaskLink]),
      ).resolves.toBe(TaskLink);
    });

    it("picks among several with --table", async () => {
      await expect(directedAcyclicGraphPick(ALL, "step_links")).resolves.toBe(
        StepLink,
      );
    });

    it("fails naming every @DirectedAcyclicGraph table when several match and --table is not given", async () => {
      await expect(directedAcyclicGraphPick(ALL)).rejects.toThrow(
        "Several @DirectedAcyclicGraph entities match --entities: task_links, step_links; name one with --table",
      );
    });

    it("fails pointing to render-graph-data when only a @Graph entity is found", async () => {
      await expect(directedAcyclicGraphPick([GraphLink])).rejects.toThrow(
        "graph_links is not drawn by render-directed-acyclic-graph-data; use render-graph-data instead",
      );
    });

    it("names every table in the plural when only @Graph entities are found", async () => {
      await expect(
        directedAcyclicGraphPick([GraphLink, GraphEdgeLink]),
      ).rejects.toThrow(
        "graph_links, graph_edge_links are not drawn by render-directed-acyclic-graph-data; use render-graph-data instead",
      );
    });

    it("fails pointing to render-graph-data when --table names a @Graph entity", async () => {
      await expect(
        directedAcyclicGraphPick(ALL, "graph_links"),
      ).rejects.toThrow(
        "graph_links is not drawn by render-directed-acyclic-graph-data; use render-graph-data instead",
      );
    });

    it("fails when no edge entity is found", async () => {
      await expect(directedAcyclicGraphPick([Widget])).rejects.toThrow(
        "No @DirectedAcyclicGraph or @Graph entity matched --entities src/**/*.entity.ts",
      );
    });

    it("fails when --table names a table no edge entity has", async () => {
      await expect(directedAcyclicGraphPick(ALL, "gadgets")).rejects.toThrow(
        "No @DirectedAcyclicGraph or @Graph entity has table gadgets; the edge entities found are task_links, step_links, graph_links",
      );
    });
  });
});
