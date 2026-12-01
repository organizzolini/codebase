import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphqlServerService } from "./graphql-server.service";

describe(GraphqlServerService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphqlServerService);

    expect(instance).toBeInstanceOf(GraphqlServerService);
  });

  it("round-trips an offset through its cursor", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GraphqlServerService);

    expect(instance.decodeOffsetCursor(instance.encodeOffsetCursor(40))).toBe(
      40,
    );
  });

  it("falls back to the default offset when there is no cursor", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GraphqlServerService);

    expect(instance.decodeOffsetCursor(undefined, 7)).toBe(7);
  });

  it("creates a connection with its page flags and total", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GraphqlServerService);
    const connection = instance.createConnection({
      edges: [{ cursor: "a", node: 1 }],
      hasNextPage: true,
      hasPreviousPage: false,
      totalCount: 3,
    });

    expect(connection.totalCount).toBe(3);
    expect(connection.pageInfo.endCursor).toBe("a");
  });
});
