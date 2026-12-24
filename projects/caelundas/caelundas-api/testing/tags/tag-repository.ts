import { Tag } from "@codebase/caelundas-db";

import type { DataSource, FindOptionsWhere } from "typeorm";

/** A tag to save: a field, or a value of its `parent`. */
export interface TagInput {
  name: string;
  parent?: Tag | undefined;
  slug: string;
}

/** What the tests use of a tag repository. */
export interface TagRepository {
  create: (input: TagInput) => TagInput;
  findOneByOrFail: (where: FindOptionsWhere<Tag>) => Promise<Tag>;
  save: (input: TagInput) => Promise<Tag>;
}

/**
 * Saves tags as a test reads them, `parent` becoming a `tag_edges` row; refresh `tag_trees` before reading it.
 */
export function tagRepository(dataSource: DataSource): TagRepository {
  const tags = dataSource.getRepository(Tag);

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
              "TagEdge",
            )
            .insert({ sourceNode: parent.id, targetNode: saved.id });
        }

        return saved;
      }),
  };
}

/** The key a saved tag takes: its field's key, then its slug. */
function tagKey(parent: Tag | undefined, slug: string): string {
  return parent === undefined ? slug : `${parent.key}_${slug}`;
}
