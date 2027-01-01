// 🔐 Private Constants

// 🔑 Public Constants

/** The `equation` query's description in the schema. */
export const EQUATION_QUERY_DESCRIPTION =
  "The conditions that define a combined attribute, which all hold together; null for one measured on the drawing, or that does not exist.";

/** Every node of every equation, and the attribute it reads or defines. */
export const EQUATIONS_SQL = `select node.id, node.parent_id, node.operator, node."value",
  named.slug as attribute_slug, named."name" as attribute_name,
  named.value_type is null as attribute_is_flag, defined.slug as defines
from attribute_expressions as node
left join attributes as named on named.id = node.attribute_id
left join attributes as defined on defined.expression_id = node.id`;

/** Operands in their order under each node. */
export const EQUATIONS_SORT = [
  "node.parent_id",
  "node.position",
  "node.id",
] as const;
