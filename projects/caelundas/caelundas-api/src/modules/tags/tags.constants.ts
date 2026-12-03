import { z } from "zod";

// ♟️ Constants

/** Tags the data lists beside Zodiac that a facet menu draws inside it. */
export const ZODIAC_DIMENSIONS: readonly string[] = [
  "Element",
  "Modality",
  "Polarity",
];

/** The name of the tag the dimensions nest inside. */
export const ZODIAC_NAME = "Zodiac";

/** Prefix of a tag root's field id. */
export const TAG_ROOT_PREFIX = "tag:";

/** Compares text counting digits as numbers: "Harmonic 2" precedes "Harmonic 10". */
export const NATURAL_COLLATOR = new Intl.Collator("en-US", { numeric: true });

// `recursive` leads the first CTE, as every statement opens `with ${TAG_INFO_SQL}`. `tag_paths` walks
// every path from the roots, one row a path; `tag_info` keeps each tag's shortest, then first by rank.
/** Each tag's paths, then its primary path: depth, root, path and rank. */
export const TAG_INFO_SQL = `recursive tag_paths as (
    select
      t.id as tag_id,
      t."name" as tag_name,
      0 as tag_depth,
      t.id as tag_root_id,
      null::uuid as tag_parent_id,
      t."name" as tag_path,
      lpad(t.rank::text, 5, '0') || ':' || t."name" as tag_rank
    from tags t
    where not exists (select 1 from tag_edges e where e.target_node = t.id)
    union all
    select
      t.id,
      t."name",
      p.tag_depth + 1,
      p.tag_root_id,
      p.tag_id,
      p.tag_path || ' / ' || t."name",
      p.tag_rank || ' / ' || lpad(t.rank::text, 5, '0') || ':' || t."name"
    from tag_paths p
    join tag_edges e on e.source_node = p.tag_id
    join tags t on t.id = e.target_node
  ),
  tag_info as materialized (
    select distinct on (p.tag_id)
      p.tag_id, p.tag_name, p.tag_depth, p.tag_root_id, p.tag_path, p.tag_rank
    from tag_paths p
    order by p.tag_id, p.tag_depth, p.tag_rank collate "C"
  )`;

/** Path of the tag whose events last. */
export const PROGRESSIVE_TAG_PATH = "Temporality / Progressive";

// It reads `tag_paths`, so its statement starts with TAG_INFO_SQL, and it binds
// nothing, so Postgres computes it once.
/** The ids of the Progressive tag and its descendants. */
export const PROGRESSIVE_TAG_IDS_SQL = `(
    select coalesce(array_agg(distinct pc.descendant_id), '{}'::uuid[])
    from tag_paths p
    join tag_trees pc on pc.ancestor_id = p.tag_id
    where p.tag_path = '${PROGRESSIVE_TAG_PATH}'
  )`;

/** One row of the facets statement; Postgres answers counts as text. */
export const facetRowSchema = z.object({
  count: z.coerce.number(),
  depth: z.coerce.number(),
  icon: z.string().nullish().default(null),
  id: z.string(),
  is_default_group: z.boolean().default(true),
  is_filterable: z.boolean().default(true),
  is_groupable: z.boolean().default(true),
  is_selectable: z.boolean().default(true),
  is_sortable: z.boolean().default(true),
  name: z.string(),
  note: z.string().nullish().default(null),
  parent_id: z.string().nullish().default(null),
  parent_path: z.string().nullish().default(null),
  path_below_root: z.string(),
  rank: z.coerce.number().default(0),
  root_id: z.string(),
  slug: z.string(),
  tag_rank: z.string(),
});
