// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { registerTestServer } from "../src/modules/browser-stand-ins/modules/test-server/test-server.utilities";

import type * as HolderModule from "../src/modules/browser-stand-ins/modules/test-server/test-server.constants";
import type { TestServer } from "../src/modules/browser-stand-ins/modules/test-server/test-server.types";

/** A server that records its starts, resets and stops. */
interface CountingServer extends TestServer {
  /** What the page held at each reset. */
  pagesAtReset: string[];
  starts: number;
  stops: number;
}

/** A server that counts what the setup does to it. */
function createServer(): CountingServer {
  const server = {
    pagesAtReset: new Array<string>(),
    reset: async (): Promise<void> => {
      await Promise.resolve();
      server.pagesAtReset.push(document.body.textContent);
    },
    start: (): void => {
      server.starts += 1;
    },
    starts: 0,
    stop: (): void => {
      server.stops += 1;
    },
    stops: 0,
  };

  return server;
}

const earlier = createServer();
const later = createServer();

// Left on the holder by an earlier file in the worker.
registerTestServer(earlier);

// 🧪 Tests

describe("the shared React setup in a file that resets the modules", () => {
  let during: typeof HolderModule;

  describe("around the file's tests", async () => {
    // In a real file's order: the setup loads, then the file resets the
    // modules and registers its server, all before the first hook runs.
    await import("../src/react-setup");
    vi.resetModules();
    const utilities =
      await import("../src/modules/browser-stand-ins/modules/test-server/test-server.utilities");
    utilities.registerTestServer(later);

    it("starts the server registered after the reset, and no other", async () => {
      during =
        await import("../src/modules/browser-stand-ins/modules/test-server/test-server.constants");

      expect(later.starts).toBe(1);
      expect(earlier.starts).toBe(0);
    });

    it("renders into the document during a test", () => {
      render(createElement("p", undefined, "Salve"));

      expect(document.body.textContent).toBe("Salve");
    });
  });

  it("unmounts what a test rendered before resetting the server", () => {
    expect(later.pagesAtReset).toStrictEqual(["", ""]);
    expect(earlier.pagesAtReset).toStrictEqual([]);
  });

  it("stops the server it started", () => {
    expect(later.stops).toBe(1);
    expect(earlier.stops).toBe(0);
  });

  it("drops the modules the file loaded, for the next file", async () => {
    await expect(
      import("../src/modules/browser-stand-ins/modules/test-server/test-server.constants"),
    ).resolves.not.toBe(during);
  });
});
