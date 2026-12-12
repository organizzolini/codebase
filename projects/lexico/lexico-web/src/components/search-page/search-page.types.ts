// 🏷️ Types

/** What the page calls to change the search URL. */
export type SearchNavigate = (options: {
  replace: boolean;
  search: SearchParameters;
}) => unknown;

/**
 * The search parameters the route's URL carries.
 */
export interface SearchParameters {
  query?: string | undefined;
}
