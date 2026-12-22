// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CURRENT_TEST_SERVER } from "../src/modules/browser-stand-ins/modules/test-server/test-server.constants";
import { registerTestServer } from "../src/modules/browser-stand-ins/modules/test-server/test-server.utilities";

// Plain counts, as the shared setup clears every mock before each test.
const server = {
  /** What the page held at each reset. */
  pagesAtReset: new Array<string>(),
  reset: async (): Promise<void> => {
    // Late enough that only an awaited reset is done by the next test.
    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
    server.pagesAtReset.push(document.body.textContent);
  },
  /** How many resets had run when a test reset the modules. */
  resetsAtModuleReset: 0,
  start: (): void => {
    server.starts += 1;
  },
  starts: 0,
  stop: (): void => {
    server.stops += 1;
  },
  stops: 0,
};

registerTestServer(server);

/** A stand-in a project's own setup installs, which the shared one must keep. */
class ProjectResizeObserver {
  public disconnect = vi.fn<() => void>();
  public observe = vi.fn<() => void>();
  public unobserve = vi.fn<() => void>();
}

// 🧪 Tests

describe("the shared React setup", () => {
  // The setup loads inside this block, which scopes its hooks to it, so that
  // the test after the block sees what they did once its tests had run.
  describe("around a file's tests", async () => {
    // Left by an earlier file in the worker, before the setup loads.
    document.body.append("leftover");
    await import("../src/react-setup");
    const sharedObserver = globalThis.ResizeObserver;
    globalThis.ResizeObserver = ProjectResizeObserver;
    // Vitest evaluates a listed setup file again when another file has
    // imported it, registering its hooks twice; the query does the same here.
    const again = "../src/react-setup.ts?again";
    await import(/* @vite-ignore */ again);

    it("empties the page of what an earlier file left", () => {
      expect(document.body.textContent).toBe("");
    });

    it("starts the registered server once, though its hooks are doubled", () => {
      expect(server.starts).toBe(1);
      expect(CURRENT_TEST_SERVER.server).toBe(server);
    });

    it("gives jsdom a matchMedia that reports no match", () => {
      expect(globalThis.matchMedia("(width > 1px)").matches).toBe(false);
      expect(globalThis.matchMedia("(width > 1px)").matches).toBe(false);
    });

    it("gives jsdom a ResizeObserver, and keeps a project's own when it runs again", () => {
      expect(new sharedObserver(() => {}).observe).toBeTypeOf("function");
      expect(globalThis.ResizeObserver).toBe(ProjectResizeObserver);
    });

    it("renders into the document during a test", () => {
      render(<p>Salve</p>);

      expect(screen.getByText("Salve")).toBeDefined();
    });

    it("unmounts what the last test rendered, then resets the server once a test", () => {
      expect(screen.queryByText("Salve")).toBeNull();
      // One for each of the five tests before this one.
      expect(server.pagesAtReset).toStrictEqual(["", "", "", "", ""]);
    });

    // Last, as it drops the holder the server was registered on.
    it("has not stopped the server when a test resets the modules", () => {
      server.resetsAtModuleReset = server.pagesAtReset.length;
      vi.resetModules();

      expect(server.stops).toBe(0);
    });
  });

  it("still resets and stops the server after a test reset the modules", () => {
    expect(server.pagesAtReset.length).toBeGreaterThan(
      server.resetsAtModuleReset,
    );
    expect(server.stops).toBe(1);
  });
});
