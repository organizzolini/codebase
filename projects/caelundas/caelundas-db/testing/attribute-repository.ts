import { Attribute } from "../src/modules/database/modules/attribute/attribute.entities";

import type { DataSource, FindOptionsWhere } from "typeorm";

/** An attribute to save, beneath each of its `parents`. */
export interface AttributeInput {
  name: string;
  parent?: Attribute | undefined;
  parents?: readonly Attribute[];
  slug: string;
}

/** What the tests use of an attribute repository. */
export interface AttributeRepository {
  create: (input: AttributeInput) => AttributeInput;
  findOneByOrFail: (where: FindOptionsWhere<Attribute>) => Promise<Attribute>;
  save: (input: AttributeInput) => Promise<Attribute>;
}

/**
 * Saves attributes as a test reads them, `parent` or `parents` becoming `attribute_edges`; refresh `attribute_trees` before reading it.
 */
export function attributeRepository(
  dataSource: DataSource,
): AttributeRepository {
  const attributes = dataSource.getRepository(Attribute);
  const edges = dataSource.getRepository<{
    sourceNode: string;
    targetNode: string;
  }>("AttributeEdge");

  return {
    create: (input) => input,
    findOneByOrFail: async (where) => attributes.findOneByOrFail(where),
    save: async ({ name, parent, parents = [], slug }) => {
      const saved = await attributes.save(
        attributes.create({
          key: attributeKey(parent ?? parents[0], slug),
          name,
          slug,
        }),
      );

      for (const above of [
        ...(parent === undefined ? [] : [parent]),
        ...parents,
      ]) {
        await edges.insert({ sourceNode: above.id, targetNode: saved.id });
      }

      return saved;
    },
  };
}

/** The key a saved attribute takes: its first parent's key, then its slug. */
function attributeKey(parent: Attribute | undefined, slug: string): string {
  return parent === undefined ? slug : `${parent.key}/${slug}`;
}
