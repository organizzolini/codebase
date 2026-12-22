/**
 * The GraphQL mock server's start, reset and stop, filled in by `graphql-api.ts` once a test file imports it.
 * `testing/setup.ts` calls these for every file and finds them empty for any file that never imports it.
 */
export const graphqlLifecycle: {
  reset?: () => Promise<void>;
  start?: () => void;
  stop?: () => void;
} = {};
