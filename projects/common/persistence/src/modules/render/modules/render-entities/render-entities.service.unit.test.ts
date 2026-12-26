import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Network } from "../../../../../testing/fixtures/graphs/generated/network.entities";
import { ClosureTag } from "../../../../../testing/fixtures/trees/closure-tag.entities";
import { ListTag } from "../../../../../testing/fixtures/trees/list-tag.entities";
import { Widget } from "../../../../../testing/fixtures/widget.entities";
import { PluralSnakeNamingStrategy } from "../../../postgresql/postgresql.constants";
import { RenderOptionsColumnsService } from "../render-options/modules/render-options-columns/render-options-columns.service";
import { RenderOptionsSqlService } from "../render-options/modules/render-options-sql/render-options-sql.service";

import { RenderEntitiesGeneratedService } from "./modules/render-entities-generated/render-entities-generated.service";
import { withGeneratedEdges } from "./modules/render-entities-generated/render-entities-generated.utilities";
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

class InheritedLink extends GraphEdgeLink {}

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

class UndecoratedEdge {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

const FIXTURE_TREES = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/trees",
);
const NAMING = new PluralSnakeNamingStrategy();
const GLOBS = ["src/**/*.entity.ts"];
const ALL = [TaskLink, StepLink, GraphLink];
const PROVIDERS = [
  RenderEntitiesGeneratedService,
  RenderOptionsColumnsService,
  RenderOptionsSqlService,
];

describe(RenderEntitiesService, () => {
  let service: RenderEntitiesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(RenderEntitiesService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderEntitiesService, {
      providers: PROVIDERS,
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
        providers: PROVIDERS,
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

    it("resolves a graph entity with a generated edge to its generated edge class", async () => {
      const { instance } = await buildTestingModule(RenderEntitiesService, {
        providers: PROVIDERS,
      });

      const picked = instance.pickEdge({
        command: "render-graph-data",
        entities: [Network],
        globs: GLOBS,
        kinds: ["graph"],
        namingStrategy: NAMING,
        table: "networks",
      });

      expect(picked.name).toBe("NetworkLine");
      expect(instance.describeEdge(Network)).toMatchObject({
        directed: false,
        kind: "graph",
        sourceColumn: "sourceNode",
        targetColumn: "targetNode",
      });
      expect(instance.describeEdge(GraphLink)).toMatchObject({
        directed: true,
        kind: "graph",
        sourceColumn: "source",
        targetColumn: "target",
      });
    });
  });

  describe("columnNames", () => {
    it("names the columns an entity declares itself, and those it inherits from its base layers", () => {
      const names = service.columnNames(Widget);

      expect(names).toContain("displayName");
      expect(names).toContain("id");
      expect(names).toContain("createdAt");
      expect(names).toStrictEqual([...new Set(names)]);
    });

    it("names the columns of an entity that extends nothing", () => {
      expect(service.columnNames(ListTag).toSorted()).toStrictEqual([
        "id",
        "name",
      ]);
    });

    it("names the generated columns by their property for --filter and --sort", () => {
      const edge = withGeneratedEdges([Network]).find(
        (entity) => entity.name === "NetworkLine",
      );

      expect(edge).toBeDefined();
      expect(service.columnNames(edge ?? Network)).toStrictEqual([
        "sourceNode",
        "targetNode",
      ]);
    });
  });

  describe("treeCandidates", () => {
    it("lists each tree entity with the table its name maps to, skipping plain entities", () => {
      const candidates = service.treeCandidates(
        [ClosureTag, Widget, ListTag],
        NAMING,
      );

      expect(candidates).toStrictEqual([
        { entity: ClosureTag, tableName: "closure_tags" },
        { entity: ListTag, tableName: "list_tags" },
      ]);
    });

    it("lists no candidates when no entity is a tree", () => {
      expect(service.treeCandidates([Widget], NAMING)).toStrictEqual([]);
    });
  });

  describe("pickTree", () => {
    /** A pick over `entities`, as a tree command makes it. */
    const treePick = (
      entities: readonly GraphEntity[],
      table?: string,
    ): GraphEntity =>
      service.pickTree({
        entities,
        globs: ["a.ts"],
        namingStrategy: NAMING,
        table,
      });

    it("picks the only tree entity when --table is not given", () => {
      expect(treePick([ClosureTag])).toBe(ClosureTag);
    });

    it("picks the tree entity whose table --table names", () => {
      expect(treePick([ClosureTag, ListTag], "list_tags")).toBe(ListTag);
    });

    it("fails naming every tree table when several match and --table is not given", () => {
      expect(() => treePick([ClosureTag, ListTag])).toThrow(
        "Several @Tree entities match --entities: closure_tags, list_tags; name one with --table",
      );
    });

    it("fails when no tree entity matched the globs", () => {
      expect(() => treePick([])).toThrow(
        "No @Tree entity matched --entities a.ts",
      );
    });

    it("fails naming the trees found when --table names none of them", () => {
      expect(() => treePick([ClosureTag], "gadgets")).toThrow(
        "No @Tree entity has table gadgets; the trees found are closure_tags",
      );
    });
  });

  describe("resolveFiles", () => {
    it("resolves each glob to its files, sorted and without repeats", () => {
      const files = service.resolveFiles([
        `${FIXTURE_TREES}/*.entities.ts`,
        `${FIXTURE_TREES}/closure-tag.entities.ts`,
      ]);

      expect(files.map((file) => path.basename(file))).toStrictEqual([
        "closure-tag.entities.ts",
        "list-tag.entities.ts",
        "path-tag.entities.ts",
        "set-tag.entities.ts",
      ]);
    });

    it("fails naming a glob that matches no file", () => {
      expect(() =>
        service.resolveFiles([`${FIXTURE_TREES}/nothing-*.ts`]),
      ).toThrow("--entities matched no files: ");
    });
  });

  describe("importEntityClasses", () => {
    it("keeps the entity classes a file exports and skips its other exports", async () => {
      const entities = await service.importEntityClasses([
        path.join(import.meta.dirname, "render-entities.constants.ts"),
        path.join(FIXTURE_TREES, "closure-tag.entities.ts"),
      ]);

      expect(entities).toStrictEqual([ClosureTag]);
    });
  });

  describe("edgeEntities", () => {
    it("lists the classes decorated with @DirectedAcyclicGraph or @Graph, inherited or not", () => {
      expect(
        service.edgeEntities([
          Widget,
          StepLink,
          UndecoratedEdge,
          InheritedLink,
          GraphLink,
        ]),
      ).toStrictEqual([StepLink, InheritedLink, GraphLink]);
    });

    it("keeps a class marked with both kinds, so reading it names the conflict", () => {
      expect(service.edgeEntities([BothLink])).toStrictEqual([BothLink]);
    });

    it("lists the graph entity, never the generated edge, as the declaring entity", () => {
      expect(service.edgeEntities(withGeneratedEdges([Network]))).toStrictEqual(
        [Network],
      );
    });
  });
});
