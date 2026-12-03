// 🔏 Private Constants

// 🌎 Public Constants

/** The tags a false flag keeps out of filters or groupings. */
export const BLOCKED_TAGS_SQL = `
  select id, is_filterable, is_groupable
  from tags
  where not is_filterable or not is_groupable
`;

/** Each tag's branch under each root: the root's child on its shortest path, the lowest rank first when paths tie. */
export const TAG_BRANCHES_SQL = `
  with recursive walk as (
    select e.source_node as root_id, e.target_node as branch_id,
      e.target_node as tag_id, 1 as depth
    from tag_edges e
    where not exists (
      select 1 from tag_edges up where up.target_node = e.source_node
    )
    union all
    select w.root_id, w.branch_id, e.target_node, w.depth + 1
    from walk w
    join tag_edges e on e.source_node = w.tag_id
  )
  select distinct on (w.root_id, w.tag_id) w.root_id, w.tag_id, w.branch_id
  from walk w
  join tags b on b.id = w.branch_id
  order by w.root_id, w.tag_id, w.depth, b.rank, b.name
`;
