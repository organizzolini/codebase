import { Index, ViewColumn, ViewEntity } from "typeorm";

// 🧬 Entities

/**
 * One row of the materialized view `attribute_trees`: an attribute and one of its descendants, itself included.
 *
 * Every path of `attribute_edges` is walked, so a pair appears once however many paths join it. The API reads it, and `refreshViews` refreshes it.
 */
@Index(
  "attribute_trees_ancestor_id_descendant_id",
  ["ancestorId", "descendantId"],
  {
    unique: true,
  },
)
@Index("attribute_trees_descendant_id", ["descendantId"])
@ViewEntity({
  expression: `with recursive walk as (
    select id as ancestor_id, id as descendant_id from attributes
    union
    select w.ancestor_id, e.target_node
    from walk as w
    inner join attribute_edges as e on e.source_node = w.descendant_id
)
select ancestor_id, descendant_id from walk`,
  materialized: true,
  name: "attribute_trees",
})
export class AttributeTree {
  /** The attribute that holds the descendant. */
  @ViewColumn()
  ancestorId!: string;

  /** The attribute beneath, or the ancestor itself. */
  @ViewColumn()
  descendantId!: string;
}
