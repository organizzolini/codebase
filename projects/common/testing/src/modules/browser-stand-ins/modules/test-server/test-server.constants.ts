import type { TestServerHolder } from "./test-server.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The registered test server, which the React setup hooks run. */
export const CURRENT_TEST_SERVER: TestServerHolder = {};
