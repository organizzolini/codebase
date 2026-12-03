// ♟️ Constants

/** The tags a false isGroupable flag keeps out of groupings. */
export const BLOCKED_GROUP_TAGS_SQL = `
  select id
  from tags
  where not is_groupable
`;
