import { GROUPS, TAGS } from "@codebase/enumerrans-core";

// 🔐 Private Constants

/** The slugs some group names, as its root or a filter. */
const GROUPED_SLUGS = new Set<string>(
  GROUPS.flatMap(({ slug, tags = [] }) => [slug, ...tags]),
);

// 🔑 Public Constants

/** The only tags listed or selected, ordered by rank. */
export const SERVED_TAGS: typeof TAGS = TAGS.filter(({ slug }) =>
  GROUPED_SLUGS.has(slug),
);
