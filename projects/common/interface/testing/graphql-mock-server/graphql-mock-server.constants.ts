import { setupServer } from "msw/node";

// 🔐 Private Constants

// 🔑 Public Constants

/** The MSW server answering GraphQL in tests; add handlers with `use`. */
export const graphqlMockServer = setupServer();
