import { TagTree } from "./tag.entities";

import type { EntityManager } from "typeorm";

// 🌎 Public Functions

/**
 * Rewrites `tag_trees` from `tags` and `tag_edges`, in the caller's transaction when there is one. A writer of either calls it before committing.
 */
export async function refreshTagTrees(manager: EntityManager): Promise<void> {
  const { schema, tablePath } = manager.dataSource.getMetadata(TagTree);
  const prefix = schema === undefined ? "" : `"${schema}".`;
  const trees = `${prefix}"${tablePath.split(".").at(-1)}"`;

  // Joins the caller's transaction, so the rewrite is atomic either way.
  await manager.transaction(async (transaction) => {
    await transaction.query(`DELETE FROM ${trees}`);
    await transaction.query(
      `INSERT INTO ${trees} (ancestor_id, descendant_id)
       WITH RECURSIVE walk AS (
         SELECT id AS ancestor_id, id AS descendant_id FROM ${prefix}"tags"
         UNION
         SELECT walk.ancestor_id, edge.target_node
         FROM walk
         INNER JOIN ${prefix}"tag_edges" AS edge ON edge.source_node = walk.descendant_id
       )
       SELECT ancestor_id, descendant_id FROM walk`,
    );
  });
}

// 🔏 Private Functions
