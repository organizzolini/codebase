import net from "node:net";

import { createMock } from "@golevelup/ts-vitest";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresPortForwardError } from "./postgresql-port-forward.constants";
import { PostgresqlPortForwardService } from "./postgresql-port-forward.service";

import type { LoggerService } from "@codebase/observability";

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

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlPortForwardService);
  });

  it.each([
    ["no address", null],
    ["a pipe address", "/tmp/pipe"],
  ])("fails clearly when the free port has %s", async (_name, address) => {
    expect.hasAssertions();

    vi.spyOn(net, "createServer").mockReturnValue(serverAt(address));

    await expect(
      new PostgresqlPortForwardService(createMock<LoggerService>()).open({
        access: [],
        project: "fixture",
      }),
    ).rejects.toThrow(PostgresPortForwardError);
  });

  describe("forwardFailureMessage", () => {
    const service = new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    );

    it("says the forward was not ready in time", () => {
      expect(service.forwardFailureMessage({ kind: "timeout" }, "")).toContain(
        "not ready after 15 seconds",
      );
    });

    it("carries the error that stopped kubectl from starting", () => {
      expect(
        service.forwardFailureMessage(
          { detail: "spawn kubectl ENOENT", kind: "error" },
          "",
        ),
      ).toContain("spawn kubectl ENOENT");
    });

    it("carries what kubectl printed when it closed", () => {
      expect(
        service.forwardFailureMessage(
          { code: 1, kind: "closed" },
          "unable to listen\n",
        ),
      ).toContain("unable to listen");
    });

    it("falls back to the exit code when kubectl printed nothing", () => {
      expect(
        service.forwardFailureMessage({ code: 1, kind: "closed" }, ""),
      ).toContain("exit code 1");
    });
  });
});
