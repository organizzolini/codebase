import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Tag } from "@codebase/caelundas-db";

import { FacetsService } from "./modules/facets/facets.service";
import { NaturalOrderService } from "./modules/natural-order/natural-order.service";
import { FACET_FLAGS, PATH_SEPARATOR, RANK_WIDTH } from "./tags.constants";

import type { EventFacetEntity } from "./modules/facets/event-facet.entities";
import type { FacetOperation, TagIndex, TagNode, TagPath } from "./tags.types";
import type { GraphQLData } from "@codebase/interface";
import type { GraphRepository } from "@codebase/persistence";

/**
 * Owns the tags' reading: the index of every field and value, and the facets
 * it makes.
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
   * Prefixes a value name that another value shares with its field's name.
   */
  private labelRepeats({
    nodes,
    paths,
  }: Pick<TagIndex, "nodes" | "paths">): void {
    const values = [...paths].filter(([, path]) => path.parentId !== null);
    const uses = new Map<string, number>();

    for (const [, { name }] of values) {
      uses.set(name, (uses.get(name) ?? 0) + 1);
    }

    for (const [id, { name, names }] of values) {
      const node = nodes.get(id);

      if (node !== undefined && (uses.get(name) ?? 0) > 1) {
        node.label = `${String(names[0])} ${name}`;
      }
    }
  }

  /**
   * A tag as the index holds it.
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
      section: tag.section ?? null,
      slug: tag.slug,
    };
  }

  /**
   * The path to a tag: its field's path carried to it, or its own for a field.
   */
  private toPath(
    tag: Tag,
    field: null | TagPath,
    fieldId: null | string,
  ): TagPath {
    const step = `${String(tag.rank).padStart(RANK_WIDTH, "0")}:${tag.slug}`;
    return {
      name: tag.name,
      names: [...(field?.names ?? []), tag.name],
      parentId: fieldId,
      path:
        field === null ? tag.slug : `${field.path}${PATH_SEPARATOR}${tag.slug}`,
      rankPath:
        field === null ? step : `${field.rankPath}${PATH_SEPARATOR}${step}`,
      tagKey: tag.key,
    };
  }

  // 🌎 Public Methods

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
   * Reads every field with its values, the values in their rank.
   */
  public async index(): Promise<TagIndex> {
    const roots = await this.tagRepository.getRoots();
    const children = new Map<string, readonly string[]>();
    const nodes = new Map<string, TagNode>();
    const paths = new Map<string, TagPath>();

    for (const root of roots) {
      const tree = await this.tagRepository.findDescendantsTree(root);
      const values = tree.children.toSorted((left, right) =>
        this.naturalOrderService.compareRanked(left, right),
      );
      const field = this.toPath(tree, null, null);

      nodes.set(tree.id, this.toNode(tree));
      paths.set(tree.id, field);
      children.set(
        tree.id,
        values.map(({ id }) => id),
      );

      for (const value of values) {
        nodes.set(value.id, this.toNode(value));
        paths.set(value.id, this.toPath(value, field, tree.id));
      }
    }

    this.labelRepeats({ nodes, paths });

    return {
      children,
      idByKey: new Map([...nodes.values()].map(({ id, key }) => [key, id])),
      keyById: new Map([...nodes.values()].map(({ id, key }) => [id, key])),
      nodes,
      paths,
      roots: roots.map(({ id }) => id),
    };
  }

  /**
   * Every field in its rank, each with its values and their event counts.
   */
  public toFacets(
    index: TagIndex,
    counts: ReadonlyMap<string, number> = new Map(),
  ): GraphQLData<EventFacetEntity>[] {
    const toNodes = (ids: readonly string[]): TagNode[] =>
      ids.flatMap((id) => index.nodes.get(id) ?? []);

    return this.facetsService.rankRoots(toNodes(index.roots)).map((field) => ({
      ...this.facetsService.toFacetRoot(field),
      values: toNodes(index.children.get(field.id) ?? []).map((value) =>
        this.facetsService.toFacetValue(value, counts.get(value.id) ?? 0),
      ),
    }));
  }
}
