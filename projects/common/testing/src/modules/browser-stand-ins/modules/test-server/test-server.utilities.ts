import { CURRENT_TEST_SERVER } from "./test-server.constants";

import type { TestServer } from "./test-server.types";

// 🌎 Public Functions

/**
 * Registers the server the React setup starts before a file's tests,
 * resets after each and stops after the last. Later calls replace it.
 */
export function registerTestServer(server: TestServer): void {
  CURRENT_TEST_SERVER.server = server;
}

// 🔏 Private Functions
