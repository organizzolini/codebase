import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Tag } from "@codebase/caelundas-db";

import { FacetsService } from "./modules/facets/facets.service";
import { NaturalOrderService } from "./modules/natural-order/natural-order.service";
import { FACET_FLAGS, PATH_SEPARATOR, RANK_WIDTH } from "./tags.constants";

import type { EventFacetEntity } from "./modules/facets/event-facet.entities";
import type { RankedName } from "./modules/natural-order/natural-order.types";
import type {
  FacetOperation,
  FacetRow,
  TagIndex,
  TagNode,
  TagPath,
} from "./tags.types";
import type { GraphQLData } from "@codebase/interface";
import type { GraphRepository } from "@codebase/persistence";

/**
 * Owns the tag graph's reading: the index of every tag and path, and the facet
 * rows and facets it makes.
 */
@Injectable()
export class TagsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Tag) private readonly tagRepository: GraphRepository<Tag>,
    private readonly facetsService: FacetsService,
    private readonly naturalOrderService: NaturalOrderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The path to a node: its parent's path carried one level further.
   */
  private buildPath(node: TagNode, parent: null | TagPath): TagPath {
    const rank = String(node.rank).padStart(RANK_WIDTH, "0");
    const rankStep = `${rank}:${node.slug}`;
    const own = {
      name: node.name,
      tagId: node.id,
      tagKey: node.key,
    };

    if (parent === null) {
      return {
        ...own,
        depth: 0,
        ids: [node.id],
        names: [node.name],
        parentId: null,
        path: node.slug,
        rankPath: rankStep,
        rootId: node.id,
        rootKey: node.key,
      };
    }

    return {
      ...own,
      depth: parent.depth + 1,
      ids: [...parent.ids, node.id],
      names: [...parent.names, node.name],
      parentId: parent.tagId,
      path: `${parent.path}${PATH_SEPARATOR}${node.slug}`,
      rankPath: `${parent.rankPath}${PATH_SEPARATOR}${rankStep}`,
      rootId: parent.rootId,
      rootKey: parent.rootKey,
    };
  }

  /**
   * Each tag's parents, by id, with the names along one path of each.
   */
  private collectParents(
    rows: readonly FacetRow[],
  ): Map<string, Map<string, readonly string[]>> {
    const parentNames = new Map<string, Map<string, readonly string[]>>();

    for (const row of rows) {
      if (row.parentId !== null) {
        const parents =
          parentNames.get(row.id) ?? new Map<string, readonly string[]>();

        parents.set(row.parentId, parents.get(row.parentId) ?? row.parentNames);
        parentNames.set(row.id, parents);
      }
    }

    return parentNames;
  }

  /**
   * Each tag's shortest path, then the first by rank.
   */
  private findPrimary(
    paths: ReadonlyMap<string, readonly TagPath[]>,
  ): Map<string, TagPath> {
    const primary = new Map<string, TagPath>();

    for (const [id, tagPaths] of paths) {
      const [first] = tagPaths.toSorted(
        (left, right) =>
          left.depth - right.depth ||
          this.naturalOrderService.compareText(left.rankPath, right.rankPath),
      );

      if (first !== undefined) {
        primary.set(id, first);
      }
    }

    return primary;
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
      const ancestors = path.names.slice(0, -1).toReversed();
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
   * Every tag, the children of each, and the tags with no parent, read once.
   */
  private async readGraph(): Promise<{
    children: Map<string, string[]>;
    nodes: Map<string, TagNode>;
    roots: Map<string, TagNode>;
  }> {
    const components = await this.tagRepository.findConnectedComponents();
    const nodes = new Map<string, TagNode>();
    const children = new Map<string, string[]>();
    const roots = new Map<string, TagNode>();

    for (const tag of components.flatMap((component) => component.nodes)) {
      const node = this.toNode(tag);

      nodes.set(tag.id, node);
      roots.set(tag.id, node);
    }

    for (const edge of components.flatMap(({ edges }) => edges)) {
      const parentId = String(edge.source);
      const id = String(edge.target);

      children.set(parentId, [...(children.get(parentId) ?? []), id]);
      roots.delete(id);
    }

    return { children, nodes, roots };
  }

  /**
   * A stored tag as the index holds it, labelled by its own name until duplicates are told apart.
   */
  private toNode(tag: Tag): TagNode {
    return {
      icon: tag.icon ?? null,
      id: tag.id,
      isDefaultGroup: tag.isDefaultGroup,
      isFilterable: tag.isFilterable,
      isGroupable: tag.isGroupable,
      isSelectable: tag.isSelectable,
      isSortable: tag.isSortable,
      key: tag.key,
      label: tag.name,
      name: tag.name,
      note: tag.note ?? null,
      rank: tag.rank,
      slug: tag.slug,
    };
  }

  /**
   * Records every path down from a tag, itself included.
   */
  private walk(
    node: TagNode,
    parent: null | TagPath,
    found: {
      children: ReadonlyMap<string, readonly string[]>;
      nodes: ReadonlyMap<string, TagNode>;
      paths: Map<string, TagPath[]>;
    },
  ): void {
    const path = this.buildPath(node, parent);

    found.paths.set(node.id, [...(found.paths.get(node.id) ?? []), path]);

    for (const id of found.children.get(node.id) ?? []) {
      const child = found.nodes.get(id);

      if (child !== undefined) {
        this.walk(child, path, found);
      }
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
   * Reads the whole tag graph once, then finds every path, ancestor and child in it.
   */
  public async index(): Promise<TagIndex> {
    const { children, nodes, roots } = await this.readGraph();
    const paths = new Map<string, TagPath[]>();

    for (const root of roots.values()) {
      this.walk(root, null, { children, nodes, paths });
    }

    const primary = this.findPrimary(paths);
    const labels = this.labelDuplicates(primary);

    for (const node of nodes.values()) {
      node.label = labels.get(node.id) ?? node.name;
    }

    return {
      ancestors: new Map(
        [...paths].map(([id, tagPaths]) => [
          id,
          new Set(tagPaths.flatMap(({ ids }) => ids.slice(0, -1))),
        ]),
      ),
      children,
      idByKey: new Map([...nodes.values()].map(({ id, key }) => [key, id])),
      keyById: new Map([...nodes.values()].map(({ id, key }) => [id, key])),
      nodes,
      paths,
      primary,
      roots: [...roots.keys()],
    };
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
          namesBelowRoot: path.names.slice(1),
          note: node.note,
          parentId: path.parentId,
          parentNames: path.names.slice(0, -1),
          pathBelowRoot: path.path.slice(
            root.slug.length + PATH_SEPARATOR.length,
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

      return this.naturalOrderService.compareText(leftPath, rightPath);
    });
  }

  /**
   * Assembles the tag roots, each with its tags, one value a path.
   */
  public toFacets(rows: readonly FacetRow[]): GraphQLData<EventFacetEntity>[] {
    const facets = new Map<string, GraphQLData<EventFacetEntity>>();
    const levelsByPath = new Map<string, RankedName[]>();
    const parentNames = this.collectParents(rows);
    const roots = this.facetsService.rankRoots(
      rows.filter((row) => row.depth === 0),
    );

    for (const root of roots) {
      facets.set(root.id, this.facetsService.toFacetRoot(root));
    }

    for (const row of rows) {
      if (row.depth !== 0) {
        levelsByPath.set(
          `${row.key}\u0000${row.pathBelowRoot}`,
          this.naturalOrderService.toRankedLevels(row.tagRank),
        );
        facets
          .get(row.rootId)
          ?.values.push(
            this.facetsService.toFacetValue(row, parentNames.get(row.id)),
          );
      }
    }

    for (const facet of facets.values()) {
      facet.values.sort((left, right) =>
        this.naturalOrderService.compareRankedPaths(
          levelsByPath.get(`${left.id}\u0000${left.path}`) ?? [],
          levelsByPath.get(`${right.id}\u0000${right.path}`) ?? [],
        ),
      );
    }

    return [...facets.values()];
  }
}
