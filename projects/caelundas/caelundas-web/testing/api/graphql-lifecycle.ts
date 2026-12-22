/**
 * Mock server lifecycle, filled by `graphql-api.ts` on import.
 */
interface GraphqlLifecycle {
  reset?: () => Promise<void>;
  start?: () => void;
  stop?: () => void;
}

// On `globalThis`, so that a test file calling `vi.resetModules()` fills the
// same holder the setup hooks already read.
declare global {
  var caelundasGraphqlLifecycle: GraphqlLifecycle | undefined;
}

export const graphqlLifecycle: GraphqlLifecycle =
  (globalThis.caelundasGraphqlLifecycle ??= {});
