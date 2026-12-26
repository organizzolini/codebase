import { ATTRIBUTE_LEVEL_SQL } from "../../meanderaw-api.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The `attributes` query's description in the schema. */
export const ATTRIBUTES_QUERY_DESCRIPTION =
  "Every root, the attributes a meander can be queried by under it and their values, and a query's limits, all from the database.";

// A meander holds one of a number's values, so its count adds up their links.
// A category's values may overlap, so only it counts distinct meanders.
/** A row per root, attribute and value, with its count of meanders. */
export const ATTRIBUTES_SQL = `with links as (
  select attribute_id as id, count(*) as count from meander_attributes group by attribute_id
), counts as (
  select id, count from links
  union all
  select option.parent_id as id, cast(sum(links.count) as bigint) as count
  from links
  inner join attributes as option on option.id = links.id
  where option.parent_id in (select id from attributes where value_type = 'number')
  group by option.parent_id
  union all
  select option.parent_id as id, count(distinct link.meander_id) as count
  from meander_attributes as link
  inner join attributes as option on option.id = link.attribute_id
  where option.parent_id in (select id from attributes where value_type = 'category')
  group by option.parent_id
)
select attribute.slug, attribute."name", attribute.note, attribute.icon, attribute.link,
  attribute.section, attribute."value", attribute.value_type, attribute.default_value,
  cast(attribute.rank as integer) as rank, field.slug as parent_slug,
  attribute.is_filterable, attribute.is_filter_required, attribute.is_groupable,
  attribute.is_group_default, attribute.is_selectable, attribute.is_selected_default,
  attribute.is_sortable, attribute.is_sorted_default,
  counts.count,
  ${ATTRIBUTE_LEVEL_SQL} as level
from attributes as attribute
left join (select id, slug, rank, parent_id as root_id from attributes) as field
  on field.id = attribute.parent_id
left join (select id, slug, rank from attributes) as root on root.id = field.root_id
left join counts on counts.id = attribute.id`;

/** Menu order: roots, attributes, then values by rank and number. */
export const ATTRIBUTES_SORT = [
  "coalesce(root.rank, field.rank, attribute.rank)",
  "coalesce(root.slug, field.slug, attribute.slug)",
  // The attribute's place under its root, the root itself first.
  "case when root.id is not null then field.rank when field.id is not null then attribute.rank else -1 end",
  "case when root.id is not null then field.slug else attribute.slug end",
  "case when root.id is null then 0 else 1 end",
  "attribute.rank",
  `attribute."value"`,
  "attribute.slug",
] as const;
