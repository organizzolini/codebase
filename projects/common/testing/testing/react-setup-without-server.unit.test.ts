// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { CURRENT_TEST_SERVER } from "../src/modules/browser-stand-ins/modules/test-server/test-server.constants";

import type * as HolderModule from "../src/modules/browser-stand-ins/modules/test-server/test-server.constants";

// 🧪 Tests

describe("the shared React setup in a file that registers no server", () => {
  let during: typeof HolderModule;

  describe("around the file's tests", async () => {
    await import("../src/react-setup");

    it("starts nothing", async () => {
      during =
        await import("../src/modules/browser-stand-ins/modules/test-server/test-server.constants");

      expect(CURRENT_TEST_SERVER).toStrictEqual({});
    });
  });

  it("keeps the modules loaded when no test reset them", async () => {
    await expect(
      import("../src/modules/browser-stand-ins/modules/test-server/test-server.constants"),
    ).resolves.toBe(during);
  });
});
