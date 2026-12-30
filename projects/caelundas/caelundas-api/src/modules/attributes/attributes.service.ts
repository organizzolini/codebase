import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Attribute } from "@codebase/caelundas-db";
import { AnalyticalIngestService } from "@codebase/persistence";

import {
  BODY_KEY,
  FACET_FLAGS,
  PATH_SEPARATOR,
  RANK_WIDTH,
} from "./attributes.constants";
import { toExternalKey } from "./attributes.utilities";
import { AttributeRowsService } from "./modules/attribute-rows/attribute-rows.service";
import { NaturalOrderService } from "./modules/natural-order/natural-order.service";

import type {
  AttributeIndex,
  AttributeNode,
  AttributePath,
  FacetOperation,
} from "./attributes.types";
import type { AttributeRowsOptions } from "./modules/attribute-rows/attribute-rows.types";
import type { GraphQLData } from "@codebase/interface";
import type { Attribute as AttributeRow } from "@codebase/interface/attributes";
import type { GraphRepository } from "@codebase/persistence";

/**
 * Owns the attributes' reading: the index of every field and value, and the rows
 * it makes.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Attribute)
    private readonly attributeRepository: GraphRepository<Attribute>,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly attributeRowsService: AttributeRowsService,
    private readonly naturalOrderService: NaturalOrderService,
  ) {}

  // 🔐 Private Fields

  /** The one index kept, and the snapshot read before it. */
  private latest:
    | undefined
    | { index: Promise<AttributeIndex>; snapshot: string };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Reads every field with its values, the values in their rank. A root only heads its fields, so it is indexed as neither.
   */
  private async build(): Promise<AttributeIndex> {
    const { attributes, parentIds } = await this.readAttributes();
    const { children, headings, nodes, paths } = this.indexFields(
      attributes,
      parentIds,
    );

    for (const attribute of attributes) {
      const fieldId = parentIds.get(attribute.id);
      const values = fieldId === undefined ? undefined : children.get(fieldId);

      if (fieldId !== undefined && values !== undefined) {
        values.push(attribute.id);
        nodes.set(attribute.id, this.toNode(attribute));
        paths.set(
          attribute.id,
          this.toPath(attribute, paths.get(fieldId) ?? null, fieldId),
        );
      }
    }

    this.labelRepeats({ nodes, paths });

    return {
      children,
      headings,
      idByKey: new Map([...nodes.values()].map(({ id, key }) => [key, id])),
      keyById: new Map([...nodes.values()].map(({ id, key }) => [id, key])),
      nodes,
      paths,
      roots: [...children.keys()],
    };
  }

  /** Drops a failed build, unless a newer one has replaced it. */
  private forget(index: Promise<AttributeIndex>): void {
    if (this.latest?.index === index) this.latest = undefined;
  }

  /**
   * The fields, the children of roots, each takes its root's name as its section.
   */
  private indexFields(
    attributes: readonly Attribute[],
    parentIds: ReadonlyMap<string, string>,
  ): {
    children: Map<string, string[]>;
    headings: AttributeNode[];
    nodes: Map<string, AttributeNode>;
    paths: Map<string, AttributePath>;
  } {
    const byId = new Map(
      attributes.map((attribute) => [attribute.id, attribute]),
    );
    const children = new Map<string, string[]>();
    const nodes = new Map<string, AttributeNode>();
    const paths = new Map<string, AttributePath>();

    for (const field of attributes) {
      const root = byId.get(parentIds.get(field.id) ?? "");

      if (root && !parentIds.has(root.id)) {
        children.set(field.id, []);
        nodes.set(field.id, this.toNode(field, root));
        paths.set(field.id, this.toPath(field, null, null));
      }
    }

    const headings = attributes
      .filter(({ id }) => !parentIds.has(id))
      .map((root) => this.toNode(root));

    return { children, headings, nodes, paths };
  }

  /**
   * Prefixes a value name that another value shares with its field's name, but a body's never.
   */
  private labelRepeats({
    nodes,
    paths,
  }: Pick<AttributeIndex, "nodes" | "paths">): void {
    const values = [...paths].flatMap(([id, { name, names, parentId }]) =>
      parentId === null ? [] : [{ id, name, names, parentId }],
    );
    const seen = new Set<string>();
    const repeated = new Set<string>();

    for (const { name } of values) {
      if (seen.has(name)) repeated.add(name);
      seen.add(name);
    }

    for (const { id, name, names, parentId } of values) {
      const node = nodes.get(id);
      const isBody = nodes.get(parentId)?.key === BODY_KEY;

      if (node !== undefined && !isBody && repeated.has(name)) {
        node.label = `${String(names[0])} ${name}`;
      }
    }
  }

  /**
   * Every attribute in rank order, and the parent of each but the roots.
   */
  private async readAttributes(): Promise<{
    attributes: Attribute[];
    parentIds: Map<string, string>;
  }> {
    const graphs = await this.attributeRepository.findConnectedComponents();
    const edges = graphs.flatMap((graph) => graph.edges);
    const attributes = graphs.flatMap((graph) => graph.nodes);

    return {
      attributes: attributes.toSorted((left, right) =>
        this.naturalOrderService.compareRanked(left, right),
      ),
      parentIds: new Map(
        edges.map(({ source, target }) => [String(target), String(source)]),
      ),
    };
  }

  /**
   * An attribute as the index holds it, a field taking its root's name as its section.
   */
  private toNode(attribute: Attribute, root?: Attribute): AttributeNode {
    return {
      heading: root === undefined ? null : toExternalKey(root.key),
      icon: attribute.icon ?? null,
      id: attribute.id,
      isDefaultGroup: attribute.isDefaultGroup,
      isFilterable: attribute.isFilterable,
      isGroupable: attribute.isGroupable,
      isSelectable: attribute.isSelectable,
      isSortable: attribute.isSortable,
      key: toExternalKey(attribute.key),
      label: attribute.name,
      name: attribute.name,
      note: attribute.note ?? null,
      rank: attribute.rank,
      section: root?.name ?? attribute.section ?? null,
      slug: attribute.slug,
    };
  }

  /**
   * The path to an attribute: its field's path carried to it, or its own for a field.
   */
  private toPath(
    attribute: Attribute,
    field: AttributePath | null,
    fieldId: null | string,
  ): AttributePath {
    const step = `${String(attribute.rank).padStart(RANK_WIDTH, "0")}:${attribute.slug}`;
    return {
      attributeKey: toExternalKey(attribute.key),
      name: attribute.name,
      names: [...(field?.names ?? []), attribute.name],
      parentId: fieldId,
      path:
        field === null
          ? attribute.slug
          : `${field.path}${PATH_SEPARATOR}${attribute.slug}`,
      rankPath:
        field === null ? step : `${field.rankPath}${PATH_SEPARATOR}${step}`,
    };
  }

  // 🌎 Public Methods

  /**
   * The ids of the attributes an operation's flag keeps out.
   */
  public findBlocked(
    index: AttributeIndex,
    operation: FacetOperation,
  ): Set<string> {
    const blocked = new Set<string>();

    for (const node of index.nodes.values()) {
      if (!node[FACET_FLAGS[operation]]) {
        blocked.add(node.id);
      }
    }

    return blocked;
  }

  /** The index, built again only once an ingest has changed the copies. */
  public async index(): Promise<AttributeIndex> {
    const snapshot = await this.analyticalIngestService.readSnapshot(
      this.attributeRepository.manager.dataSource,
    );

    // Nothing awaits between these lines, so requests arriving together share a build.
    if (this.latest?.snapshot !== snapshot) {
      this.latest = { index: this.build(), snapshot };
    }
    const { index } = this.latest;

    try {
      return await index;
    } catch (error) {
      this.forget(index);
      throw error;
    }
  }

  /** The rows of the attributes query, one for each thing it can name. */
  public toRows(options: AttributeRowsOptions): GraphQLData<AttributeRow>[] {
    return this.attributeRowsService.toRows(options);
  }
}
