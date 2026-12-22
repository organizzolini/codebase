import { describe, expect, it, vi } from "vitest";

import { registerTestServer } from "@codebase/testing/test-server";

import { graphqlTestServer } from "../index";

// 🧪 Tests

vi.mock("@codebase/testing/test-server", () => ({
  registerTestServer: vi.fn<() => void>(),
}));

// Copied on import, as the shared setup clears every mock before each test.
const registrations = [...vi.mocked(registerTestServer).mock.calls];

describe("the testing entry", () => {
  it("registers the GraphQL mock server when imported", () => {
    expect(registrations).toStrictEqual([[graphqlTestServer]]);
  });
});
