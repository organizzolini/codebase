import { ATTRIBUTE_LEVEL_SQL } from "../../meanderaw-api.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The `attributes` query's description in the schema. */
export const ATTRIBUTES_QUERY_DESCRIPTION =
  "Every attribute a meander can be queried by, each field and its values, and a query's limits, all from the database.";

// A number is a field whose values all stand for one. A meander holds one of
// them, so its count adds up their links. Other fields' values may overlap, so
// only they count distinct meanders.
/** A row per attribute, with its count of meanders. */
export const ATTRIBUTES_SQL = `with links as (
  select attribute_id as id, count(*) as count from meander_attributes group by attribute_id
), fields as (
  select parent_id as id, count(*) as options, count("value") as numbers
  from attributes where ${ATTRIBUTE_LEVEL_SQL} = 'value' group by parent_id
), counts as (
  select id, count from links
  union all
  select option.parent_id as id, cast(sum(links.count) as bigint) as count
  from links
  inner join attributes as option on option.id = links.id
  where option.parent_id in (select id from fields where numbers = options)
  group by option.parent_id
  union all
  select option.parent_id as id, count(distinct link.meander_id) as count
  from meander_attributes as link
  inner join attributes as option on option.id = link.attribute_id
  where option.parent_id in (select id from fields where numbers < options)
  group by option.parent_id
)
select attribute.slug, attribute."name", attribute.note, attribute.icon, attribute.link,
  attribute.section, attribute."value", field.slug as parent_slug,
  attribute.is_filterable, attribute.is_filter_required, attribute.is_groupable,
  attribute.is_group_default, attribute.is_selectable, attribute.is_selected_default,
  attribute.is_sortable, attribute.is_sorted_default,
  fields.options, fields.numbers, counts.count,
  ${ATTRIBUTE_LEVEL_SQL} as level
from attributes as attribute
left join (select id, slug, rank from attributes) as field on field.id = attribute.parent_id
left join counts on counts.id = attribute.id
left join fields on fields.id = attribute.id`;

/** Menu order: fields by rank, each then its values by number. */
export const ATTRIBUTES_SORT = [
  "coalesce(field.rank, attribute.rank)",
  "coalesce(field.slug, attribute.slug)",
  "level",
  `attribute."value"`,
  "attribute.slug",
] as const;
