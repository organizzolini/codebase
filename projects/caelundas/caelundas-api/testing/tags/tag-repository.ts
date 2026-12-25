import { Attribute } from "@codebase/caelundas-db";

import type { DataSource, FindOptionsWhere } from "typeorm";

/** A tag to save: a field, or a value of its `parent`. */
export interface TagInput {
  name: string;
  parent?: Attribute | undefined;
  slug: string;
}

/** What the tests use of a tag repository. */
export interface TagRepository {
  create: (input: TagInput) => TagInput;
  findOneByOrFail: (where: FindOptionsWhere<Attribute>) => Promise<Attribute>;
  save: (input: TagInput) => Promise<Attribute>;
}

/**
 * Saves tags as a test reads them, `parent` becoming an `attribute_edges` row; refresh `attribute_trees` before reading it.
 */
export function tagRepository(dataSource: DataSource): TagRepository {
  const tags = dataSource.getRepository(Attribute);

  return {
    create: (input) => input,
    findOneByOrFail: async (where) => tags.findOneByOrFail(where),
    save: async ({ name, parent, slug }) =>
      // One transaction, as the name check runs when it commits, after the edges.
      dataSource.transaction(async (manager) => {
        const saved = await manager.save(
          tags.create({ key: tagKey(parent, slug), name, slug }),
        );

        if (parent !== undefined) {
          await manager
            .getRepository<{ sourceNode: string; targetNode: string }>(
              "AttributeEdge",
            )
            .insert({ sourceNode: parent.id, targetNode: saved.id });
        }

        return saved;
      }),
  };
}

/** The key a saved tag takes: its field's key, then its slug. */
function tagKey(parent: Attribute | undefined, slug: string): string {
  return parent === undefined ? slug : `${parent.key}_${slug}`;
}
