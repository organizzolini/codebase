import { Attribute } from "@codebase/caelundas-db";

import type { DataSource, FindOptionsWhere } from "typeorm";

/** A tag to save, beneath each of its `parents`. */
export interface TagInput {
  key?: string | undefined;
  name: string;
  parent?: Attribute | undefined;
  parents?: readonly Attribute[];
  slug: string;
}

/** What the tests use of a tag repository. */
export interface TagRepository {
  create: (input: TagInput) => TagInput;
  findOneByOrFail: (where: FindOptionsWhere<Attribute>) => Promise<Attribute>;
  save: (input: TagInput) => Promise<Attribute>;
}

/**
 * Saves tags as a test reads them, `parent` or `parents` becoming `attribute_edges`; refresh `attribute_trees` before reading it.
 */
export function tagRepository(dataSource: DataSource): TagRepository {
  const tags = dataSource.getRepository(Attribute);
  const edges = dataSource.getRepository<{
    sourceNode: string;
    targetNode: string;
  }>("AttributeEdge");

  return {
    create: (input) => input,
    findOneByOrFail: async (where) => tags.findOneByOrFail(where),
    save: async ({ key, name, parent, parents = [], slug }) => {
      const saved = await tags.save(
        tags.create({
          key: key ?? tagKey(parent ?? parents[0], slug),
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

/** The key a saved tag takes: its first parent's key, then its slug. */
function tagKey(parent: Attribute | undefined, slug: string): string {
  return parent === undefined ? slug : `${parent.key}_${slug}`;
}
