import { Attribute } from "@codebase/caelundas-db";

import type { DataSource, FindOptionsWhere } from "typeorm";

/** The root every field a test saves sits under. */
const ROOT = { key: "root_test", name: "Test", slug: "test" };

/** An attribute to save: a field, or a value of its `parent`. */
export interface AttributeInput {
  name: string;
  parent?: Attribute | undefined;
  slug: string;
}

/** What the tests use of an attribute repository. */
export interface AttributeRepository {
  create: (input: AttributeInput) => AttributeInput;
  findOneByOrFail: (where: FindOptionsWhere<Attribute>) => Promise<Attribute>;
  save: (input: AttributeInput) => Promise<Attribute>;
}

/**
 * Saves attributes as a test reads them, a field going under one root and `parent` becoming an `attribute_edges` row; refresh `attribute_trees` before reading it.
 */
export function attributeRepository(
  dataSource: DataSource,
): AttributeRepository {
  const attributes = dataSource.getRepository(Attribute);

  return {
    create: (input) => input,
    findOneByOrFail: async (where) => attributes.findOneByOrFail(where),
    save: async ({ name, parent, slug }) =>
      // One transaction, as the name check runs when it commits, after the edges.
      dataSource.transaction(async (manager) => {
        const above =
          parent ??
          (await manager.findOneBy(Attribute, { key: ROOT.key })) ??
          (await manager.save(attributes.create({ ...ROOT })));
        const saved = await manager.save(
          attributes.create({ key: attributeKey(parent, slug), name, slug }),
        );

        await manager
          .getRepository<{ sourceNode: string; targetNode: string }>(
            "AttributeEdge",
          )
          .insert({ sourceNode: above.id, targetNode: saved.id });

        return saved;
      }),
  };
}

/** The key a saved attribute takes: its field's key, then its slug. */
function attributeKey(parent: Attribute | undefined, slug: string): string {
  return parent === undefined ? slug : `${parent.key}_${slug}`;
}
