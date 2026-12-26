import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import _ from "lodash";

import { Attribute } from "@codebase/caelundas-db";

import { AttributePathsService } from "../attribute-paths/attribute-paths.service";

import { ATTRIBUTE_EDGE_ENTITY } from "./attributes.constants";
import { AttributeMetadataService } from "./modules/attribute-metadata/attribute-metadata.service";

import type {
  AttributeEdgeRow,
  AttributeFields,
  AttributeNode,
  AttributePath,
  KnownAttributes,
} from "./attributes.types";
import type { GraphRepository, GraphSubgraph } from "@codebase/persistence";
import type { EntityManager } from "typeorm";

/**
 * Turns the paths events are classified under into nodes of the stored
 * `attributes` graph, inserting any root, field, value or edge that is missing.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Attribute)
    private readonly attributeRepository: GraphRepository<Attribute>,
    private readonly attributeMetadataService: AttributeMetadataService,
    private readonly attributePathsService: AttributePathsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Records a new node's slug among its siblings; throws when one has it.
   */
  private claimSlug(
    slugs: Map<string, string>,
    parentId: null | string,
    name: string,
  ): string {
    const slug = this.attributePathsService.attributeSlug(name);
    const key = this.attributePathsService.attributeNodeKey(parentId, slug);
    const sibling = slugs.get(key);

    if (sibling !== undefined) {
      throw new Error(
        `🚫 The attributes "${sibling}" and "${name}" share the slug "${slug}" under ${parentId ?? "the root"}.`,
      );
    }
    slugs.set(key, name);

    return slug;
  }

  /**
   * The id of a path's last node, saving missing nodes from its root down and recording them in `known`.
   */
  private async ensurePath(
    manager: EntityManager,
    path: AttributePath,
    known: KnownAttributes,
  ): Promise<string> {
    let parentId: null | string = null;
    let id = "";

    for (const node of this.pathNodes(path)) {
      const stored = known.ids.get(
        this.attributePathsService.attributeNodeKey(parentId, node.name),
      );

      if (stored === undefined) {
        id = await this.saveNode(manager, { ...node, parentId }, known);
      } else {
        id = stored;
        await this.syncFields(manager, { fields: node.fields, id }, known);
      }
      parentId = id;
    }

    return id;
  }

  /** A path's nodes from the top: its root, its field, then its value. */
  private pathNodes(path: AttributePath): AttributeNode[] {
    const [field, value] = path;
    const root = this.attributeMetadataService.rootOf(field);
    const nodes = [
      {
        fields: this.attributeMetadataService.rootFields(root),
        key: this.attributePathsService.attributeSlugPath(["root", root]),
        name: root,
      },
      {
        fields: this.attributeMetadataService.attributeFields([field]),
        key: this.attributePathsService.attributeSlugPath([field]),
        name: field,
      },
    ];

    return value === undefined
      ? nodes
      : [
          ...nodes,
          {
            fields: this.attributeMetadataService.attributeFields(path),
            key: this.attributePathsService.attributeSlugPath([field, value]),
            name: value,
          },
        ];
  }

  /** Records stored nodes, each under its parent. */
  private recordGraph(
    known: KnownAttributes,
    graph: GraphSubgraph<Attribute>,
  ): void {
    const parents = new Map(
      graph.edges.map(({ source, target }) => [String(target), String(source)]),
    );

    for (const node of graph.nodes) {
      const parentId = parents.get(node.id) ?? null;

      known.ids.set(
        this.attributePathsService.attributeNodeKey(parentId, node.name),
        node.id,
      );
      known.slugs.set(
        this.attributePathsService.attributeNodeKey(parentId, node.slug),
        node.name,
      );
      known.fields.set(node.id, {
        icon: node.icon ?? null,
        isDefaultGroup: node.isDefaultGroup,
        isFilterable: node.isFilterable,
        isGroupable: node.isGroupable,
        isSelectable: node.isSelectable,
        isSortable: node.isSortable,
        note: node.note ?? null,
        rank: node.rank,
        section: node.section ?? null,
      });
    }
  }

  /** Saves a node under its parent and returns its id. */
  private async saveNode(
    manager: EntityManager,
    node: AttributeNode & { parentId: null | string },
    known: KnownAttributes,
  ): Promise<string> {
    const { fields, key, name, parentId } = node;
    const slug = this.claimSlug(known.slugs, parentId, name);
    const saved = await manager
      .getRepository(Attribute)
      .save(manager.create(Attribute, { ...fields, key, name, slug }));

    if (parentId !== null) {
      await manager
        .getRepository<AttributeEdgeRow>(ATTRIBUTE_EDGE_ENTITY)
        .insert({ sourceNode: parentId, targetNode: saved.id });
    }
    known.ids.set(
      this.attributePathsService.attributeNodeKey(parentId, name),
      saved.id,
    );
    known.fields.set(saved.id, fields);

    return saved.id;
  }

  /**
   * Brings a stored node's menu flags, rank, section, icon, and note to what its path declares, so a rerun updates them.
   */
  private async syncFields(
    manager: EntityManager,
    node: { fields: AttributeFields; id: string },
    known: KnownAttributes,
  ): Promise<void> {
    if (!_.isEqual(known.fields.get(node.id), node.fields)) {
      await manager.getRepository(Attribute).update(node.id, node.fields);
      known.fields.set(node.id, node.fields);
    }
  }

  // 🌎 Public Methods

  /**
   * Maps each path to its last node's id, saving missing nodes in the caller's transaction. Concurrent runs may collide, so rerun.
   */
  async resolve(
    manager: EntityManager,
    paths: readonly AttributePath[],
  ): Promise<Map<string, string>> {
    const known: KnownAttributes = {
      fields: new Map(),
      ids: new Map(),
      slugs: new Map(),
    };

    for (const graph of await this.attributeRepository.findConnectedComponents()) {
      this.recordGraph(known, graph);
    }

    const resolved = new Map<string, string>();

    for (const path of paths) {
      const key = this.attributePathsService.attributePathKey(path);
      if (!resolved.has(key)) {
        resolved.set(key, await this.ensurePath(manager, path, known));
      }
    }

    return resolved;
  }
}
