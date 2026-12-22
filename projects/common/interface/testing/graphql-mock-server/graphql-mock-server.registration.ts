import { registerTestServer } from "@codebase/testing/test-server";

import {
  resetGraphqlMockServer,
  startGraphqlMockServer,
  stopGraphqlMockServer,
} from "./graphql-mock-server.utilities";

import type { TestServer } from "@codebase/testing/test-server/types";

/** The GraphQL mock server, as the shared React setup runs it. */
export const graphqlTestServer: TestServer = {
  reset: resetGraphqlMockServer,
  start: startGraphqlMockServer,
  stop: stopGraphqlMockServer,
};

registerTestServer(graphqlTestServer);
