import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { Attribute, AttributeExpression } from "@codebase/meanderaw-db";

import {
  ATTRIBUTE_WRITE_CHUNK_SIZE,
  UnknownAttributeError,
} from "./attribute-catalog.constants";
import { AttributeDefinitionsService } from "./modules/attribute-definitions/attribute-definitions.service";

import type { ExpressionTree } from "../attribute-expressions/attribute-expressions.types";
import type {
  AttributeFields,
  AttributeIds,
  LinkedMeander,
} from "./attribute-catalog.types";
import type { AttributeDefinition } from "./modules/attribute-definitions/attribute-definitions.types";
import type { EntityManager } from "typeorm";

/**
 * Writes the `attributes` table and the expression trees, and says which attributes a meander links to.
 */
@Injectable()
export class AttributeCatalogService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(AttributeDefinitionsService)
    private readonly definitionsService: AttributeDefinitionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A stored tree as one string, so two can be compared. */
  private describeStored(
    node: AttributeExpression,
    children: Partial<Record<string, readonly AttributeExpression[]>>,
  ): string {
    const operands = (children[node.id] ?? []).map((child) =>
      this.describeStored(child, children),
    );

    return JSON.stringify([
      node.kind,
      node.attributeId ?? node.operator ?? node.value,
      operands,
    ]);
  }

  /** A defined tree, described as {@link describeStored} does a stored one, its leaves resolved through `keys`. */
  private describeTree(tree: ExpressionTree, keys: AttributeIds): string {
    if (tree.kind === "number") {
      return JSON.stringify([tree.kind, tree.value, []]);
    }
    if (tree.kind === "attribute") {
      return JSON.stringify([
        tree.kind,
        this.attributeId(keys, tree.attribute),
        [],
      ]);
    }

    return JSON.stringify([
      tree.kind,
      tree.operator,
      tree.children.map((child) => this.describeTree(child, keys)),
    ]);
  }

  /** The columns a definition sets, so a rerun can compare and update them. */
  private fields(
    definition: AttributeDefinition,
    ids: AttributeIds,
  ): AttributeFields {
    const {
      expression: _expression,
      isNumber: _isNumber,
      key: _key,
      parentSlug,
      ...own
    } = definition;

    return {
      ...own,
      parentId: parentSlug === null ? null : this.attributeId(ids, parentSlug),
    };
  }

  /** Inserts new attributes, fields before their values, and records their ids. */
  private async insert(
    manager: EntityManager,
    ids: AttributeIds,
    definitions: readonly AttributeDefinition[],
  ): Promise<void> {
    const [fields, values] = _.partition(
      definitions,
      ({ parentSlug }) => parentSlug === null,
    );

    for (const group of [fields, values]) {
      for (const chunk of _.chunk(group, ATTRIBUTE_WRITE_CHUNK_SIZE)) {
        const { identifiers } = await manager.insert(
          Attribute,
          chunk.map((definition) => this.fields(definition, ids)),
        );
        for (const [index, definition] of chunk.entries()) {
          ids.set(definition.slug, String(identifiers[index]?.["id"]));
        }
      }
    }
  }

  /** Whether a stored tree says what the defined one does. */
  private isStored(
    keys: AttributeIds,
    {
      children,
      root,
      tree,
    }: {
      children: Partial<Record<string, readonly AttributeExpression[]>>;
      root: AttributeExpression | undefined;
      tree: ExpressionTree | null;
    },
  ): boolean {
    if (root === undefined || tree === null) {
      return root === undefined && tree === null;
    }

    return (
      this.describeStored(root, children) === this.describeTree(tree, keys)
    );
  }

  /** Deletes each stored attribute no definition names, with its links. */
  private async removeGone(
    manager: EntityManager,
    ids: AttributeIds,
    {
      definitions,
      stored,
    }: {
      definitions: readonly AttributeDefinition[];
      stored: readonly Attribute[];
    },
  ): Promise<void> {
    const slugs = new Set(definitions.map(({ slug }) => slug));
    const removed = stored.filter(({ slug }) => !slugs.has(slug));

    for (const chunk of _.chunk(removed, ATTRIBUTE_WRITE_CHUNK_SIZE)) {
      await manager.delete(
        Attribute,
        chunk.map(({ id }) => id),
      );
    }
    for (const { slug } of removed) ids.delete(slug);
  }

  /** Deletes whole trees: operands and closure rows cascade, and `expression_id` is set null. */
  private async removeRoots(
    manager: EntityManager,
    roots: readonly AttributeExpression[],
  ): Promise<void> {
    for (const chunk of _.chunk(roots, ATTRIBUTE_WRITE_CHUNK_SIZE)) {
      await manager.delete(
        AttributeExpression,
        chunk.map(({ id }) => id),
      );
    }
  }

  /** Saves a tree node beneath its parent, then its operands in order. */
  private async saveNode(
    manager: EntityManager,
    keys: AttributeIds,
    {
      parent,
      position,
      tree,
    }: {
      parent: AttributeExpression | null;
      position: number;
      tree: ExpressionTree;
    },
  ): Promise<AttributeExpression> {
    const node = await manager.getTreeRepository(AttributeExpression).save(
      manager.create(AttributeExpression, {
        attributeId:
          tree.kind === "attribute"
            ? this.attributeId(keys, tree.attribute)
            : null,
        kind: tree.kind,
        operator: tree.kind === "operator" ? tree.operator : null,
        parent,
        position,
        value: tree.kind === "number" ? tree.value : null,
      }),
    );
    const operands = tree.kind === "operator" ? tree.children : [];

    for (const [index, operand] of operands.entries()) {
      await this.saveNode(manager, keys, {
        parent: node,
        position: index,
        tree: operand,
      });
    }

    return node;
  }

  /** Makes `attributes` hold exactly the definitions, and returns their ids. */
  private async syncAttributes(
    manager: EntityManager,
    definitions: readonly AttributeDefinition[],
    stored: readonly Attribute[],
  ): Promise<AttributeIds> {
    const bySlug = new Map(stored.map((row) => [row.slug, row]));
    const ids: AttributeIds = new Map(stored.map((row) => [row.slug, row.id]));
    await this.insert(
      manager,
      ids,
      definitions.filter(({ slug }) => !bySlug.has(slug)),
    );

    for (const definition of definitions) {
      const row = bySlug.get(definition.slug);
      if (row === undefined) continue;

      const fields = this.fields(definition, ids);

      if (!_.isMatch(row, fields)) {
        await manager.update(Attribute, row.id, fields);
      }
    }

    return ids;
  }

  /**
   * Saves each tree its definition now says otherwise, then deletes every root no attribute names: replaced, dropped, or left by a merge.
   */
  private async syncExpressions(
    manager: EntityManager,
    keys: AttributeIds,
    definitions: readonly AttributeDefinition[],
  ): Promise<void> {
    const stored = await manager
      .getRepository(Attribute)
      .find({ order: { slug: "ASC" } });
    const nodes = await manager
      .getRepository(AttributeExpression)
      .find({ order: { id: "ASC" } });
    const byId = new Map(nodes.map((node) => [node.id, node]));
    // Each node's operands, in their order.
    const children = _.groupBy(
      _.sortBy(nodes, ({ position }) => position),
      ({ parentId }) => parentId ?? "",
    );
    const trees = new Map(
      definitions.map(({ expression, slug }) => [slug, expression]),
    );

    const kept = new Set<string>();

    for (const attribute of stored) {
      const tree = trees.get(attribute.slug) ?? null;
      const root = byId.get(attribute.expressionId ?? "");

      const current = await this.syncTree(manager, keys, {
        attributeId: attribute.id,
        children,
        root,
        tree,
      });
      if (current !== undefined) kept.add(current);
    }
    await this.removeRoots(
      manager,
      nodes.filter(({ id, parentId }) => parentId === null && !kept.has(id)),
    );
  }

  /**
   * Keeps an attribute's stored tree where it says what the definition does, else saves the defined one. Returns the kept root's id.
   */
  private async syncTree(
    manager: EntityManager,
    keys: AttributeIds,
    {
      attributeId,
      children,
      root,
      tree,
    }: {
      attributeId: string;
      children: Partial<Record<string, readonly AttributeExpression[]>>;
      root: AttributeExpression | undefined;
      tree: ExpressionTree | null;
    },
  ): Promise<string | undefined> {
    if (this.isStored(keys, { children, root, tree })) return root?.id;
    if (tree === null) return undefined;

    const saved = await this.saveNode(manager, keys, {
      parent: null,
      position: 0,
      tree,
    });
    await manager.update(Attribute, attributeId, { expressionId: saved.id });

    return undefined;
  }

  /** Every definition, and one for each stored value of a number still defined. */
  private wantedDefinitions(
    stored: readonly Attribute[],
  ): AttributeDefinition[] {
    const wanted = [...this.definitionsService.definitions()];

    for (const { slug } of stored) {
      const value = this.definitionsService.valueDefinition(slug);
      if (value !== undefined) wanted.push(value);
    }

    return wanted;
  }

  // 🌎 Public Methods

  /** Inserts the number values among `slugs` that `ids` lacks, and records their ids there. */
  public async addValues(
    manager: EntityManager,
    ids: AttributeIds,
    slugs: readonly string[],
  ): Promise<void> {
    const values = [...new Set(slugs)]
      .filter((slug) => !ids.has(slug))
      .map((slug) => {
        const value = this.definitionsService.valueDefinition(slug);
        if (value === undefined) throw new UnknownAttributeError(slug);

        return value;
      });

    await this.insert(manager, ids, values);
  }

  /** An attribute's id; throws for a slug that has none. */
  public attributeId(ids: AttributeIds, slug: string): string {
    const id = ids.get(slug);

    if (id === undefined) throw new UnknownAttributeError(slug);

    return id;
  }

  /**
   * Makes the tables hold every field, flag and tree, keeping stored number values and ids, in the caller's transaction. Links are the caller's, and go with a removed attribute.
   */
  public async sync(manager: EntityManager): Promise<AttributeIds> {
    const stored = await manager
      .getRepository(Attribute)
      .find({ order: { slug: "ASC" } });
    const definitions = this.wantedDefinitions(stored);
    const ids = await this.syncAttributes(manager, definitions, stored);
    // A tree's leaf names a key, whose attribute this resolves to.
    const keys: AttributeIds = new Map(
      definitions.flatMap(({ key, slug }) =>
        key === null ? [] : [[key, this.attributeId(ids, slug)]],
      ),
    );
    await this.syncExpressions(manager, keys, definitions);
    // After the trees, which may no longer read them.
    await this.removeGone(manager, ids, { definitions, stored });

    return ids;
  }

  /** The slugs a meander links to: its rows, its columns, and each attribute or value it holds. */
  public toSlugs(meander: LinkedMeander): string[] {
    return Object.entries({
      columns: meander.columns,
      rows: meander.rows,
      ...meander.attributes,
    }).flatMap(
      ([key, value]) => this.definitionsService.linkSlug(key, value) ?? [],
    );
  }
}
