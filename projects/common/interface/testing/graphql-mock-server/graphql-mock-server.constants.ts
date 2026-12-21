import { setupServer } from "msw/node";

// 🔐 Private Constants

/** Request ids the server has started and not yet ended. */
export const PENDING_REQUESTS = new Set<string>();

/** The real `setTimeout`, taken before any test fakes the timers. */
export const REAL_SET_TIMEOUT = globalThis.setTimeout;

/** Counts every request start and end, so settling sees brief requests. */
export const REQUEST_EVENTS = { count: 0 };

/** Most turns settling waits, as a never-answering handler never ends. */
export const SETTLE_LIMIT_TURNS = 1000;

/** Quiet turns after which no request is still reaching the server. */
export const SETTLED_TURNS = 8;

// 🔑 Public Constants

/** The MSW server answering GraphQL in tests; add handlers with `use`. */
export const graphqlMockServer = setupServer();
