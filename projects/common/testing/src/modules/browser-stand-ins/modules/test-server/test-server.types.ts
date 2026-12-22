// 🏷️ Types

/** A mock server the React setup runs. */
export interface TestServer {
  /** Restores the server between tests. */
  reset: () => Promise<void>;
  /** Starts listening, before a file's first test. */
  start: () => void;
  /** Stops listening, after a file's last test. */
  stop: () => void;
}

/** Where a registered server waits for the setup hooks. */
export interface TestServerHolder {
  /** Set from start to stop. */
  isStarted?: boolean;
  /** The last one registered. */
  server?: TestServer;
}
