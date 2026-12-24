import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import _ from "lodash";

import { Tag } from "@codebase/caelundas-db";

import { TagParentsService } from "../tag-paths/modules/tag-parents/tag-parents.service";
import { TagPathsService } from "../tag-paths/tag-paths.service";

import { TagMetadataService } from "./modules/tag-metadata/tag-metadata.service";
import { TAG_EDGE_ENTITY } from "./tags.constants";
import { tagSlug } from "./tags.utilities";

import type { KnownTags, TagEdgeRow, TagPath } from "./tags.types";
import type { GraphRepository, GraphSubgraph } from "@codebase/persistence";
import type { EntityManager } from "typeorm";

/**
 * Turns the paths events are classified under into nodes of the stored
 * `tags` graph, inserting any node or edge that is missing. A node declared
 * under several parents gets an edge from each.
 */
@Injectable()
export class TagsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Tag) private readonly tagRepository: GraphRepository<Tag>,
    private readonly tagMetadataService: TagMetadataService,
    private readonly tagParentsService: TagParentsService,
    private readonly tagPathsService: TagPathsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Records the node among a parent's children, so a sibling with its name or slug is caught here and not by the database.
   */
  private claimSibling(
    known: KnownTags,
    parentId: string,
    node: { id: string; name: string },
  ): void {
    const named = known.ids.get(
      this.tagPathsService.tagNodeKey(parentId, node.name),
    );

    if (named !== undefined && named !== node.id) {
      throw new Error(
        `🚫 The tag "${node.name}" is already a different child of ${parentId}.`,
      );
    }
    this.claimSlug(known.slugs, parentId, node.name);
    known.ids.set(
      this.tagPathsService.tagNodeKey(parentId, node.name),
      node.id,
    );
  }

  /**
   * Records a new node's slug among its siblings; throws when one has it.
   */
  private claimSlug(
    slugs: Map<string, string>,
    parentId: null | string,
    name: string,
  ): string {
    const slug = tagSlug(name);
    const key = this.tagPathsService.tagNodeKey(parentId, slug);
    const sibling = slugs.get(key);

    if (sibling !== undefined) {
      throw new Error(
        `🚫 The tags "${sibling}" and "${name}" share the slug "${slug}" under ${parentId ?? "the root"}.`,
      );
    }
    slugs.set(key, name);

    return slug;
  }

  /**
   * Gives the node an edge from each other parent its path declares, saving the parents on the way.
   */
  private async ensureExtraParents(
    manager: EntityManager,
    node: { id: string; name: string; path: TagPath },
    known: KnownTags,
  ): Promise<void> {
    for (const parentPath of this.tagParentsService.otherParents(node.path)) {
      const parentId = await this.ensurePath(manager, parentPath, known);

      if (
        !known.edges.has(this.tagPathsService.tagEdgeKey(parentId, node.id))
      ) {
        this.claimSibling(known, parentId, node);
        await manager
          .getRepository<TagEdgeRow>(TAG_EDGE_ENTITY)
          .insert({ sourceNode: parentId, targetNode: node.id });
        known.edges.add(this.tagPathsService.tagEdgeKey(parentId, node.id));
      }
    }
  }

  /**
   * The id of a path's last node, saving missing nodes on the way down and recording them in `known`.
   */
  private async ensurePath(
    manager: EntityManager,
    path: TagPath,
    known: KnownTags,
  ): Promise<string> {
    let parentId: null | string = null;
    let id = "";
    let leaf = "";

    for (const [index, name] of path.entries()) {
      const nodePath = path.slice(0, index + 1);
      const stored = known.ids.get(
        this.tagPathsService.tagNodeKey(parentId, name),
      );

      if (stored === undefined) {
        id = await this.saveNode(
          manager,
          { name, parentId, path: nodePath },
          known,
        );
      } else {
        id = stored;
        await this.syncFields(manager, { id, path: nodePath }, known);
      }
      parentId = id;
      leaf = name;
    }
    await this.ensureExtraParents(manager, { id, name: leaf, path }, known);

    return id;
  }

  /**
   * Records stored nodes and the edges joining them, each node under every parent, or as a root when it has none.
   */
  private recordGraph(known: KnownTags, graph: GraphSubgraph<Tag>): void {
    const parents = new Map<string, string[]>();
    for (const edge of graph.edges) {
      const parentId = String(edge.source);
      const id = String(edge.target);
      parents.set(id, [...(parents.get(id) ?? []), parentId]);
      known.edges.add(this.tagPathsService.tagEdgeKey(parentId, id));
    }

    for (const node of graph.nodes) {
      known.fields.set(node.id, {
        icon: node.icon ?? null,
        isDefaultGroup: node.isDefaultGroup,
        isFilterable: node.isFilterable,
        isGroupable: node.isGroupable,
        isSelectable: node.isSelectable,
        isSortable: node.isSortable,
        note: node.note ?? null,
        rank: node.rank,
      });

      for (const parentId of parents.get(node.id) ?? [null]) {
        known.ids.set(
          this.tagPathsService.tagNodeKey(parentId, node.name),
          node.id,
        );
        known.slugs.set(
          this.tagPathsService.tagNodeKey(parentId, node.slug),
          node.name,
        );
      }
    }
  }

  /**
   * Saves the node a path ends in, under its parent, and returns its id.
   */
  private async saveNode(
    manager: EntityManager,
    node: { name: string; parentId: null | string; path: readonly string[] },
    known: KnownTags,
  ): Promise<string> {
    const { name, parentId, path } = node;
    const slug = this.claimSlug(known.slugs, parentId, name);
    const { icon, note } = this.tagMetadataService.tagMetadata(path);
    const rank = this.tagPathsService.tagRank(path);
    const saved = await manager.getRepository(Tag).save(
      manager.create(Tag, {
        ...this.tagMetadataService.tagMenuFlags(path),
        icon,
        key: this.tagPathsService.tagKey(path),
        name,
        note,
        rank,
        slug,
      }),
    );

    if (parentId !== null) {
      await manager
        .getRepository<TagEdgeRow>(TAG_EDGE_ENTITY)
        .insert({ sourceNode: parentId, targetNode: saved.id });
      known.edges.add(this.tagPathsService.tagEdgeKey(parentId, saved.id));
    }
    known.ids.set(this.tagPathsService.tagNodeKey(parentId, name), saved.id);
    known.fields.set(saved.id, {
      ...this.tagMetadataService.tagMenuFlags(path),
      icon,
      note,
      rank,
    });

    return saved.id;
  }

  /**
   * Brings a stored node's menu flags, rank, icon, and note to what its path declares, so a rerun updates them.
   */
  private async syncFields(
    manager: EntityManager,
    node: { id: string; path: readonly string[] },
    known: KnownTags,
  ): Promise<void> {
    const wanted = {
      ...this.tagMetadataService.tagMenuFlags(node.path),
      ...this.tagMetadataService.tagMetadata(node.path),
      rank: this.tagPathsService.tagRank(node.path),
    };
    if (!_.isEqual(known.fields.get(node.id), wanted)) {
      await manager.getRepository(Tag).update(node.id, wanted);
      known.fields.set(node.id, wanted);
    }
  }

  // 🌎 Public Methods

  /**
   * Maps each path to its last node's id, saving missing nodes in the caller's transaction. Concurrent runs may collide, so rerun.
   */
  async resolve(
    manager: EntityManager,
    paths: readonly TagPath[],
  ): Promise<Map<string, string>> {
    const known: KnownTags = {
      edges: new Set(),
      fields: new Map(),
      ids: new Map(),
      slugs: new Map(),
    };

    for (const graph of await this.tagRepository.findConnectedComponents()) {
      this.recordGraph(known, graph);
    }

    const resolved = new Map<string, string>();

    for (const path of paths) {
      const key = this.tagPathsService.tagPathKey(path);
      if (!resolved.has(key)) {
        resolved.set(key, await this.ensurePath(manager, path, known));
      }
    }

    return resolved;
  }
}
