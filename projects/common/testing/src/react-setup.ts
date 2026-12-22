import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { matchMediaStandIn } from "./modules/browser-stand-ins/browser-stand-ins.utilities";
import * as holderModule from "./modules/browser-stand-ins/modules/test-server/test-server.constants";

import type {
  TestServer,
  TestServerHolder,
} from "./modules/browser-stand-ins/modules/test-server/test-server.types";

/**
 * The Vitest setup every React project's jsdom tests share: an empty page, a
 * `matchMedia` that components can read on render, the rendered tree unmounted
 * after each test, and the registered test server run around a file's tests. A
 * project lists it in `setupFiles` after its own setup.
 */

/** The server these hooks started, if they are the ones that did. */
let started: undefined | { holder: TestServerHolder; server: TestServer };

// `cleanup` leaves what the code itself adds to the body, such as the span
// Recharts measures text in, for the worker's later test files.
document.body.replaceChildren();

vi.stubGlobal("matchMedia", matchMediaStandIn);

beforeAll(async () => {
  const { CURRENT_TEST_SERVER: holder } = await importHolderModule();
  const { isStarted, server } = holder;

  if (server !== undefined && isStarted !== true) {
    server.start();
    holder.isStarted = true;
    started = { holder, server };
  }
});

afterEach(async () => {
  cleanup();

  const { CURRENT_TEST_SERVER: holder } = await importHolderModule();

  // A test that reset the modules leaves an empty holder behind.
  await (holder.server ?? started?.server)?.reset();
});

afterAll(async () => {
  if (started !== undefined) {
    started.server.stop();
    started.holder.isStarted = false;
    started = undefined;
  }

  // A file that calls `vi.resetModules()`, so that its `vi.mock` reaches
  // modules already loaded, leaves mocked ones behind. The holder coming back
  // as a new module shows the reset, and another drops them for the next file.
  if ((await importHolderModule()) !== holderModule) {
    vi.resetModules();
  }
});

/** Imports the holder afresh, as a file that reset the modules filled a new one. */
async function importHolderModule(): Promise<typeof holderModule> {
  return import("./modules/browser-stand-ins/modules/test-server/test-server.constants");
}
