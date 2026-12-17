import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Tag } from "@codebase/caelundas-db";

import { FacetsService } from "./modules/facets/facets.service";
import { NaturalOrderService } from "./modules/natural-order/natural-order.service";
import {
  FACET_FLAGS,
  PATH_SEPARATOR,
  RANK_WIDTH,
  ZODIAC_DIMENSIONS,
  ZODIAC_NAME,
} from "./tags.constants";

import type { EventFacetEntity } from "./modules/facets/event-facet.entities";
import type { RankedName } from "./modules/natural-order/natural-order.types";
import type {
  Facet,
  FacetOperation,
  FacetRow,
  FacetTag,
  TagIndex,
  TagNode,
  TagPath,
} from "./tags.types";
import type { GraphQLData } from "@codebase/interface";
import type {
  GraphDescendantsTree,
  GraphRepository,
} from "@codebase/persistence";

/**
 * Owns the tag graph's reading: the index of every tag and path, the facet
 * rows it makes, and the facet a tag and an operation make.
 */
@Injectable()
export class TagsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Tag) private readonly tags: GraphRepository<Tag>,
    private readonly facets: FacetsService,
    private readonly naturalOrder: NaturalOrderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Each tag's parents, by id, with the path of one appearance of each.
   */
  private collectParents(
    rows: readonly FacetRow[],
  ): Map<string, Map<string, string>> {
    const parentPaths = new Map<string, Map<string, string>>();

    for (const row of rows) {
      if (row.parentId !== null && row.parentPath !== null) {
        const parents = parentPaths.get(row.id) ?? new Map<string, string>();

        parents.set(row.parentId, parents.get(row.parentId) ?? row.parentPath);
        parentPaths.set(row.id, parents);
      }
    }

    return parentPaths;
  }

  /**
   * Labels tags that share a name using the nearest primary-path ancestor that tells them apart.
   */
  private labelDuplicates(
    primary: ReadonlyMap<string, TagPath>,
  ): Map<string, string> {
    const byName = new Map<
      string,
      { ancestors: string[]; name: string; tagId: string }[]
    >();

    for (const path of primary.values()) {
      const ancestors = path.path
        .split(PATH_SEPARATOR)
        .slice(0, -1)
        .toReversed();
      const group = byName.get(path.name) ?? [];

      group.push({ ancestors, name: path.name, tagId: path.tagId });
      byName.set(path.name, group);
    }

    const labels = new Map<string, string>();

    for (const group of byName.values()) {
      if (group.length > 1) {
        for (const entry of group) {
          labels.set(entry.tagId, this.pickLabel(entry, group));
        }
      }
    }

    return labels;
  }

  /**
   * Moves Element, Modality and Polarity, listed beside Zodiac, inside it after its signs; without Zodiac, unchanged.
   */
  private nestDimensions(facets: readonly Facet[]): Facet[] {
    const kept: Facet[] = [];
    const moved: Facet[] = [];

    for (const facet of facets) {
      if (ZODIAC_DIMENSIONS.includes(facet.tag.name)) {
        moved.push(facet);
      } else {
        kept.push(facet);
      }
    }

    const index = kept.findIndex((facet) => facet.tag.name === ZODIAC_NAME);
    const zodiac = kept[index];

    if (zodiac === undefined || moved.length === 0) {
      return [...facets];
    }

    kept[index] = { ...zodiac, children: [...zodiac.children, ...moved] };

    return kept;
  }

  /**
   * Picks the nearest primary-path ancestor whose name differs from every colliding tag's.
   */
  private pickLabel(
    entry: { ancestors: readonly string[]; name: string },
    group: readonly { ancestors: readonly string[]; name: string }[],
  ): string {
    let chosen = entry.ancestors[0];
    let peers = group.filter((other) => other !== entry);

    for (const [step, ancestor] of entry.ancestors.entries()) {
      chosen = ancestor;
      peers = peers.filter((other) => other.ancestors[step] === ancestor);

      if (peers.length === 0) {
        break;
      }
    }

    return chosen === undefined ? entry.name : `${chosen} ${entry.name}`;
  }

  /**
   * Records every node, key and path beneath one root's tree.
   */
  private recordTree(
    tree: GraphDescendantsTree<Tag>,
    found: {
      ancestors: Map<string, Set<string>>;
      children: Map<string, Set<string>>;
      idByKey: Map<string, string>;
      keyById: Map<string, string>;
      nodes: Map<string, TagNode>;
      paths: Map<string, TagPath[]>;
    },
  ): void {
    const pending = [tree];

    for (const node of pending) {
      found.idByKey.set(node.key, node.id);
      found.keyById.set(node.id, node.key);
      found.nodes.set(node.id, {
        icon: node.icon ?? null,
        id: node.id,
        isDefaultGroup: node.isDefaultGroup,
        isFilterable: node.isFilterable,
        isGroupable: node.isGroupable,
        isSelectable: node.isSelectable,
        isSortable: node.isSortable,
        key: node.key,
        label: node.name,
        name: node.name,
        note: node.note ?? null,
        rank: node.rank,
        slug: node.slug,
      });
      pending.push(...node.children);
    }

    this.walk(tree, null, found);
  }

  /**
   * Walks one root's tree, recording each path, parent and child it holds.
   */
  private walk(
    node: GraphDescendantsTree<Tag>,
    parent: null | TagPath,
    found: {
      ancestors: Map<string, Set<string>>;
      children: Map<string, Set<string>>;
      paths: Map<string, TagPath[]>;
    },
  ): void {
    const rank = String(node.rank).padStart(RANK_WIDTH, "0");
    const path: TagPath = {
      branchId: parent === null ? null : (parent.branchId ?? node.id),
      depth: parent === null ? 0 : parent.depth + 1,
      name: node.name,
      parentId: parent?.tagId ?? null,
      path:
        parent === null
          ? node.name
          : `${parent.path}${PATH_SEPARATOR}${node.name}`,
      rankPath:
        parent === null
          ? `${rank}:${node.name}`
          : `${parent.rankPath}${PATH_SEPARATOR}${rank}:${node.name}`,
      rootId: parent?.rootId ?? node.id,
      rootKey: parent?.rootKey ?? node.key,
      tagId: node.id,
      tagKey: node.key,
    };

    found.paths.set(node.id, [...(found.paths.get(node.id) ?? []), path]);

    if (parent !== null) {
      const above = found.ancestors.get(node.id) ?? new Set<string>();

      above.add(parent.tagId);

      for (const ancestor of found.ancestors.get(parent.tagId) ?? []) {
        above.add(ancestor);
      }

      found.ancestors.set(node.id, above);
      found.children.set(
        parent.tagId,
        (found.children.get(parent.tagId) ?? new Set<string>()).add(node.id),
      );
    }

    for (const child of node.children) {
      this.walk(child, path, found);
    }
  }

  // 🌎 Public Methods

  /**
   * The ids a set of directly carried tags stand for: themselves and their ancestors.
   */
  public closeIds(index: TagIndex, direct: readonly string[]): Set<string> {
    const ids = new Set(direct);

    for (const id of direct) {
      for (const ancestor of index.ancestors.get(id) ?? []) {
        ids.add(ancestor);
      }
    }

    return ids;
  }

  /**
   * How many of the events carry each tag or a tag beneath it.
   */
  public countEvents(
    events: readonly { allTagIds: ReadonlySet<string> }[],
  ): Map<string, number> {
    const counts = new Map<string, number>();

    for (const event of events) {
      for (const id of event.allTagIds) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    }

    return counts;
  }

  /**
   * The ids of the tags an operation's flag keeps out.
   */
  public findBlocked(index: TagIndex, operation: FacetOperation): Set<string> {
    const blocked = new Set<string>();

    for (const node of index.nodes.values()) {
      if (!node[FACET_FLAGS[operation]]) {
        blocked.add(node.id);
      }
    }

    return blocked;
  }

  /**
   * Reads the whole tag graph: each root with the tags beneath it, then every path, ancestor and child.
   */
  public async index(): Promise<TagIndex> {
    const roots = await this.tags.getRoots();
    const found = {
      ancestors: new Map<string, Set<string>>(),
      children: new Map<string, Set<string>>(),
      idByKey: new Map<string, string>(),
      keyById: new Map<string, string>(),
      nodes: new Map<string, TagNode>(),
      paths: new Map<string, TagPath[]>(),
    };

    for (const root of roots) {
      this.recordTree(await this.tags.findDescendantsTree(root), found);
    }

    const primary = new Map<string, TagPath>();

    for (const [id, paths] of found.paths) {
      const [first] = paths.toSorted(
        (left, right) =>
          left.depth - right.depth ||
          this.naturalOrder.compareText(left.rankPath, right.rankPath),
      );

      if (first !== undefined) {
        primary.set(id, first);
      }
    }

    const labels = this.labelDuplicates(primary);

    for (const node of found.nodes.values()) {
      node.label = labels.get(node.id) ?? node.name;
    }

    return {
      ancestors: found.ancestors,
      children: new Map([...found.children].map(([id, ids]) => [id, [...ids]])),
      idByKey: found.idByKey,
      keyById: found.keyById,
      nodes: found.nodes,
      paths: found.paths,
      primary,
      roots: roots.map(({ id }) => id),
    };
  }

  /**
   * Each tag's name by its id.
   */
  public nameTags(index: TagIndex): Map<string, string> {
    return new Map(
      [...index.nodes.values()].map((node) => [node.id, node.name]),
    );
  }

  /**
   * The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element, Modality and Polarity inside Zodiac.
   */
  public offer(rows: readonly FacetRow[], operation: FacetOperation): Facet[] {
    const roots: FacetRow[] = [];
    const steps = new Map<string, FacetRow[]>();

    for (const row of rows) {
      if (!row[FACET_FLAGS[operation]]) {
        continue;
      }

      if (row.depth === 0) {
        roots.push(row);
      } else if (row.depth === 1) {
        steps.set(row.rootId, [...(steps.get(row.rootId) ?? []), row]);
      }
    }

    const facets: Facet[] = [];

    for (const root of this.facets.rankRoots(roots)) {
      const children: Facet[] = [];
      const ranked = (steps.get(root.id) ?? []).toSorted((left, right) =>
        this.naturalOrder.compareRankedPaths(
          this.naturalOrder.toRankedLevels(left.tagRank),
          this.naturalOrder.toRankedLevels(right.tagRank),
        ),
      );

      for (const step of ranked) {
        children.push(this.pair(this.facets.toFacetTag(step), operation));
      }

      facets.push(
        this.pair(
          this.facets.toFacetTag(root),
          operation,
          this.nestDimensions(children),
        ),
      );
    }

    return facets;
  }

  /**
   * Pairs a tag with an operation, the nested facets beneath it if any.
   */
  public pair(
    tag: FacetTag,
    operation: FacetOperation,
    children: readonly Facet[] = [],
  ): Facet {
    return { children, operation, tag };
  }

  /**
   * One row a path each tag sits at, ordered by path, counting the events of each tag.
   */
  public toFacetRows(
    index: TagIndex,
    counts: ReadonlyMap<string, number> = new Map(),
  ): FacetRow[] {
    const rows: FacetRow[] = [];

    for (const paths of index.paths.values()) {
      for (const path of paths) {
        const node = index.nodes.get(path.tagId);
        const root = index.nodes.get(path.rootId);

        if (node === undefined || root === undefined) {
          continue;
        }

        rows.push({
          count: counts.get(path.tagId) ?? 0,
          depth: path.depth,
          icon: node.icon,
          id: node.id,
          isDefaultGroup: node.isDefaultGroup,
          isFilterable: node.isFilterable,
          isGroupable: node.isGroupable,
          isSelectable: node.isSelectable,
          isSortable: node.isSortable,
          key: node.key,
          label: node.label,
          name: node.name,
          note: node.note,
          parentId: path.parentId,
          parentPath:
            path.depth > 0
              ? path.path.slice(
                  0,
                  path.path.length - node.name.length - PATH_SEPARATOR.length,
                )
              : null,
          pathBelowRoot: path.path.slice(
            root.name.length + PATH_SEPARATOR.length,
          ),
          rank: node.rank,
          rootId: path.rootId,
          slug: node.slug,
          tagRank: path.rankPath,
        });
      }
    }

    return rows.toSorted((left, right) => {
      const leftPath = `${left.rootId}${left.pathBelowRoot}`;
      const rightPath = `${right.rootId}${right.pathBelowRoot}`;

      return this.naturalOrder.compareText(leftPath, rightPath);
    });
  }

  /**
   * Assembles the tag roots, each with its tags, one value a path.
   */
  public toFacets(rows: readonly FacetRow[]): GraphQLData<EventFacetEntity>[] {
    const facets = new Map<string, GraphQLData<EventFacetEntity>>();
    const levelsByPath = new Map<string, RankedName[]>();
    const parentPaths = this.collectParents(rows);
    const roots = this.facets.rankRoots(rows.filter((row) => row.depth === 0));

    for (const root of roots) {
      facets.set(root.id, this.facets.toFacetRoot(root));
    }

    for (const row of rows) {
      if (row.depth !== 0) {
        levelsByPath.set(
          `${row.key}\u0000${row.pathBelowRoot}`,
          this.naturalOrder.toRankedLevels(row.tagRank),
        );
        facets
          .get(row.rootId)
          ?.values.push(this.facets.toFacetValue(row, parentPaths.get(row.id)));
      }
    }

    for (const facet of facets.values()) {
      facet.values.sort((left, right) =>
        this.naturalOrder.compareRankedPaths(
          levelsByPath.get(`${left.id}\u0000${left.path}`) ?? [],
          levelsByPath.get(`${right.id}\u0000${right.path}`) ?? [],
        ),
      );
    }

    return [...facets.values()];
  }
}
