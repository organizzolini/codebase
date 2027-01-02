import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";
import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";

// 🔐 Private Constants

// 🔑 Public Constants

/** How every API serves GraphQL. */
export const GRAPHQL_SERVER_OPTIONS: ApolloDriverConfig = {
  autoSchemaFile: true,
  driver: ApolloDriver,
  playground: false,
  plugins: [ApolloServerPluginLandingPageLocalDefault()],
  sortSchema: true,
};
