/**
 * Mock server lifecycle, filled by `graphql-api.ts` on import.
 */
export const graphqlLifecycle: {
  reset?: () => Promise<void>;
  start?: () => void;
  stop?: () => void;
} = {};
