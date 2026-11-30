import net from "node:net";

import { afterEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresPortForwardError } from "./postgresql-port-forward.constants";
import { PostgresqlPortForwardService } from "./postgresql-port-forward.service";

/** A real server whose `address` reports `address`, so no port is ever found. */
function serverAt(address: null | string): net.Server {
  const server = net.createServer();
  vi.spyOn(server, "address").mockReturnValue(address);
  return server;
}

describe(PostgresqlPortForwardService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlPortForwardService);

    expect(instance).toBeInstanceOf(PostgresqlPortForwardService);
  });

  it.each([
    ["no address", null],
    ["a pipe address", "/tmp/pipe"],
  ])("fails clearly when the free port has %s", async (_name, address) => {
    expect.hasAssertions();

    vi.spyOn(net, "createServer").mockReturnValue(serverAt(address));

    await expect(
      new PostgresqlPortForwardService().open({
        environment: "production",
        project: "fixture",
      }),
    ).rejects.toThrow(PostgresPortForwardError);
  });
});
