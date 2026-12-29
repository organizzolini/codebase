import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";
import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";

import { createContext } from "./graphql-server.utilities";

// 🔐 Private Constants

// 🔑 Public Constants

/** How every API serves GraphQL, lists of queries in a request included. */
export const GRAPHQL_SERVER_OPTIONS: ApolloDriverConfig = {
  allowBatchedHttpRequests: true,
  autoSchemaFile: true,
  context: createContext,
  driver: ApolloDriver,
  playground: false,
  plugins: [ApolloServerPluginLandingPageLocalDefault()],
  sortSchema: true,
};
