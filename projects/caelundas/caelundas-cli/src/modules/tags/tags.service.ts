import { Injectable } from "@nestjs/common";

import { Tag } from "@codebase/caelundas-db";

import {
  GROUPABLE_TAGS,
  TAG_MENU_EXCLUSIONS,
} from "./modules/tag-metadata/tag-metadata-flags.constants";
import { TAG_NOTES } from "./modules/tag-metadata/tag-metadata-notes.constants";
import { TAG_EXTRA_PARENTS } from "./modules/tag-metadata/tag-metadata-parents.constants";
import { TAG_CHILD_RANKS } from "./modules/tag-metadata/tag-metadata-rank.constants";
import {
  TAG_ICON_BY_NAME,
  TAG_METADATA,
} from "./modules/tag-metadata/tag-metadata.constants";

import type {
  TagMenuFlags,
  TagMetadata,
} from "./modules/tag-metadata/tag-metadata.types";
import type { KnownTags, TagEdgeRow, TagPath } from "./tags.types";
import type { EntityManager } from "typeorm";

/**
 * Turns the paths events are classified under into nodes of the stored
 * `tags` graph, inserting any node or edge that is missing. A node declared
 * under several parents gets an edge from each.
 */
@Injectable()
export class TagsService {
  // 🏗 Dependency Injection

  constructor() {}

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
    const named = known.ids.get(this.tagNodeKey(parentId, node.name));

    if (named !== undefined && named !== node.id) {
      throw new Error(
        `🚫 The tag "${node.name}" is already a different child of ${parentId}.`,
      );
    }
    this.claimSlug(known.slugs, parentId, node.name);
    known.ids.set(this.tagNodeKey(parentId, node.name), node.id);
  }

  /**
   * Records a new node's slug among its siblings; throws when one has it.
   */
  private claimSlug(
    slugs: Map<string, string>,
    parentId: null | string,
    name: string,
  ): string {
    const slug = this.tagSlug(name);
    const key = this.tagNodeKey(parentId, slug);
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
    for (const parentPath of this.tagExtraParents(node.path)) {
      const parentId = await this.ensurePath(manager, parentPath, known);

      if (!known.edges.has(this.tagEdgeKey(parentId, node.id))) {
        this.claimSibling(known, parentId, node);
        await manager
          .getRepository<TagEdgeRow>("TagEdge")
          .insert({ sourceNode: parentId, targetNode: node.id });
        known.edges.add(this.tagEdgeKey(parentId, node.id));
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
      const stored = known.ids.get(this.tagNodeKey(parentId, name));

      if (stored === undefined) {
        id = await this.saveNode(
          manager,
          { name, parentId, path: nodePath },
          known,
        );
      } else {
        id = stored;
        await this.syncFlags(manager, { id, path: nodePath }, known);
      }
      parentId = id;
      leaf = name;
    }
    await this.ensureExtraParents(manager, { id, name: leaf, path }, known);

    return id;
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
    const { icon, note } = this.tagMetadata(path);
    const saved = await manager.getRepository(Tag).save(
      manager.create(Tag, {
        ...this.tagMenuFlags(path),
        icon,
        name,
        note,
        rank: this.tagRank(path),
        slug,
      }),
    );

    if (parentId !== null) {
      await manager
        .getRepository<TagEdgeRow>("TagEdge")
        .insert({ sourceNode: parentId, targetNode: saved.id });
      known.edges.add(this.tagEdgeKey(parentId, saved.id));
    }
    known.ids.set(this.tagNodeKey(parentId, name), saved.id);
    known.flags.set(saved.id, this.tagMenuFlags(path));

    return saved.id;
  }

  /**
   * Brings a stored node's menu flags to what its path declares, so a rerun updates them.
   */
  private async syncFlags(
    manager: EntityManager,
    node: { id: string; path: readonly string[] },
    known: KnownTags,
  ): Promise<void> {
    const wanted = this.tagMenuFlags(node.path);
    const stored = known.flags.get(node.id);

    if (
      stored?.isDefaultGroup !== wanted.isDefaultGroup ||
      stored.isFilterable !== wanted.isFilterable ||
      stored.isGroupable !== wanted.isGroupable ||
      stored.isSelectable !== wanted.isSelectable ||
      stored.isSortable !== wanted.isSortable
    ) {
      await manager.getRepository(Tag).update(node.id, wanted);
      known.flags.set(node.id, wanted);
    }
  }

  /** The key an edge is told apart by: its parent and child ids. */
  private tagEdgeKey(parentId: string, childId: string): string {
    return `${parentId}\u0000${childId}`;
  }

  /** The other parents the node at `path` sits under, each as a path; none for most nodes. */
  private tagExtraParents(path: TagPath): readonly TagPath[] {
    return TAG_EXTRA_PARENTS[path.join(" / ")] ?? [];
  }

  /**
   * The icon of the node at `path`: its own entry, else one for its name or its last word, else the nearest ancestor's.
   */
  private tagIcon(path: readonly string[]): null | string {
    const name = path.at(-1) ?? "";
    const own =
      TAG_METADATA[path.join(" / ")]?.[0] ??
      TAG_ICON_BY_NAME[name] ??
      TAG_ICON_BY_NAME[name.slice(name.lastIndexOf(" ") + 1)];

    if (own !== undefined) {
      return own;
    }

    for (let length = path.length - 1; length > 0; length -= 1) {
      const inherited = TAG_METADATA[path.slice(0, length).join(" / ")]?.[0];

      if (inherited !== undefined) {
        return inherited;
      }
    }

    return null;
  }

  // 🌎 Public Methods

  /**
   * Maps each path to its last node's id, saving missing nodes in the caller's transaction. Concurrent runs may collide, so rerun.
   */
  async resolve(
    manager: EntityManager,
    paths: readonly TagPath[],
  ): Promise<Map<string, string>> {
    const stored = await manager.getRepository(Tag).find({
      select: {
        id: true,
        isDefaultGroup: true,
        isFilterable: true,
        isGroupable: true,
        isSelectable: true,
        isSortable: true,
        name: true,
        slug: true,
      },
    });
    const edges = await manager.getRepository<TagEdgeRow>("TagEdge").find();
    const parentsOf = new Map<string, string[]>();

    for (const { sourceNode, targetNode } of edges) {
      parentsOf.set(targetNode, [
        ...(parentsOf.get(targetNode) ?? []),
        sourceNode,
      ]);
    }

    const known: KnownTags = {
      edges: new Set(
        edges.map(({ sourceNode, targetNode }) =>
          this.tagEdgeKey(sourceNode, targetNode),
        ),
      ),
      flags: new Map(
        stored.map(
          ({
            id,
            isDefaultGroup,
            isFilterable,
            isGroupable,
            isSelectable,
            isSortable,
          }) => [
            id,
            {
              isDefaultGroup,
              isFilterable,
              isGroupable,
              isSelectable,
              isSortable,
            },
          ],
        ),
      ),
      ids: new Map(),
      slugs: new Map(),
    };

    // A node is found under each of its parents, or as a root when it has none.
    for (const tag of stored) {
      for (const parentId of parentsOf.get(tag.id) ?? [null]) {
        known.ids.set(this.tagNodeKey(parentId, tag.name), tag.id);
        known.slugs.set(this.tagNodeKey(parentId, tag.slug), tag.name);
      }
    }

    const resolved = new Map<string, string>();

    for (const path of paths) {
      const key = this.tagPathKey(path);
      if (!resolved.has(key)) {
        resolved.set(key, await this.ensurePath(manager, path, known));
      }
    }

    return resolved;
  }

  /**
   * Whether each menu offers the node at `path`: every tag is grouped by, leaves included; structural tags are only grouped and sorted, applied ones filtered and grouped.
   */
  public tagMenuFlags(path: readonly string[]): TagMenuFlags {
    const key = path.join(" / ");
    const offers = (flag: keyof typeof TAG_MENU_EXCLUSIONS): boolean =>
      !TAG_MENU_EXCLUSIONS[flag].includes(key);
    const isStructural = GROUPABLE_TAGS.has(key);

    return {
      isDefaultGroup: offers("isDefaultGroup"),
      isFilterable: offers("isFilterable"),
      isGroupable: true,
      isSelectable: offers("isSelectable"),
      isSortable: isStructural && offers("isSortable"),
    };
  }

  /**
   * The icon and note of the node at `path`, from its metadata entry or the notes.
   */
  public tagMetadata(path: readonly string[]): TagMetadata {
    const key = path.join(" / ");
    const [, note = null] = TAG_METADATA[key] ?? [];

    return {
      icon: this.tagIcon(path),
      note:
        note ??
        TAG_NOTES[key] ??
        (key.startsWith("Planetary / Synodic / ") && path.length === 4
          ? "A phase of the planet's cycle with the Sun."
          : null),
    };
  }

  /**
   * The key a node is found by among stored nodes: its parent and name, unique because names are unique among siblings.
   */
  public tagNodeKey(parentId: null | string, name: string): string {
    return `${parentId ?? ""}\u0000${name}`;
  }

  /** The key a path is told apart by: its names, in order. */
  public tagPathKey(path: TagPath): string {
    return path.join("\u0000");
  }

  /**
   * Where a node sits among its siblings: its place, from 1, in its parent's list in `TAG_CHILD_RANKS`, or 0 when it is not listed.
   */
  public tagRank(path: readonly string[]): number {
    const siblings = TAG_CHILD_RANKS[path.slice(0, -1).join(" / ")];
    const index = siblings?.indexOf(path.at(-1) ?? "") ?? -1;

    return index + 1;
  }

  /**
   * A tag name as its `tags.slug` column holds it: lowercase, runs of other
   * characters as one `-`, trimmed. Throws when nothing is left.
   */
  public tagSlug(name: string): string {
    const slug = name
      .toLowerCase()
      .replaceAll(/[^a-z\d]+/gu, "-")
      .replaceAll(/^-|-$/gu, "");

    if (slug === "") {
      throw new Error(
        `🚫 The tag name "${name}" has no letters or digits to slug.`,
      );
    }

    return slug;
  }
}
