import { graphql } from "msw/graphql";

import { DEFAULT_LEXICO_API_URL } from "../src/lexico-web.constants";

import type { LibraryTextsQueryVariables } from "../src/graphql/generated/operations";

/** One path's read of a facet or of rows. */
export type PathRead<Variables extends LibraryTextsQueryVariables> = Omit<
  Variables,
  "paths"
>;

/**
 * The lexico API's GraphQL endpoint as a test double: handlers on it answer
 * only its requests, and each operation is typed by its generated document.
 */
export const lexicoApi = graphql.link(DEFAULT_LEXICO_API_URL);

/** A promise a test settles itself, to hold a read unanswered until then. */
export function toGate(): { open: () => void; opened: Promise<undefined> } {
  let open = (): void => {};
  const opened = new Promise<undefined>((resolve) => {
    open = (): void => {
      resolve(undefined);
    };
  });

  return { open, opened };
}

/** The read of each path, as the API splits them; the top's names no path. */
export function toReads<Variables extends LibraryTextsQueryVariables>({
  paths,
  ...asked
}: Variables): PathRead<Variables>[] {
  return [paths].flat().map((path) => ({
    ...asked,
    query: { ...asked.query, ...(path.length > 0 && { path }) },
  }));
}
