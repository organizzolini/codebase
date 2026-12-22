import { describe, expect, it, onTestFinished, vi } from "vitest";

import { CURRENT_TEST_SERVER } from "./test-server.constants";
import { registerTestServer } from "./test-server.utilities";

import type { TestServer } from "./test-server.types";

// 🧪 Tests

describe(registerTestServer, () => {
  it("replaces the server a first call registered", () => {
    const first: TestServer = {
      reset: vi.fn<TestServer["reset"]>(),
      start: vi.fn<TestServer["start"]>(),
      stop: vi.fn<TestServer["stop"]>(),
    };
    const second: TestServer = { ...first };
    onTestFinished(() => {
      delete CURRENT_TEST_SERVER.server;
    });

    registerTestServer(first);
    registerTestServer(second);

    expect(CURRENT_TEST_SERVER.server).toBe(second);
  });
});
