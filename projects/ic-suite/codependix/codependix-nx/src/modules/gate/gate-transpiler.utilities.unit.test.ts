import { beforeEach, describe, expect, it, vi } from "vitest";

import { registerTranspiler } from "./gate-transpiler.utilities";

/** What the mocked `require` hands the utility. */
const mocks = vi.hoisted(() => ({
  register: vi.fn<(specifier: string, parentUrl: string) => void>(),
  unregister: vi.fn<() => void>(),
}));

vi.mock("node:module", () => ({
  createRequire: (): ((specifier: string) => unknown) => (specifier) => {
    if (specifier === "node:module") {
      return { register: mocks.register };
    }

    if (specifier === "@swc-node/register/register") {
      return { register: (): (() => void) => mocks.unregister };
    }

    throw new Error(`unexpected require of ${specifier}`);
  },
}));

describe(registerTranspiler, () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers the swc loader from this plugin, not from the working directory", () => {
    expect.hasAssertions();

    registerTranspiler();

    // The consumer's root need not expose the hooks this plugin depends on.
    expect(mocks.register).toHaveBeenCalledExactlyOnceWith(
      "@swc-node/register/esm",
      expect.stringMatching(/gate-transpiler\.utilities\.ts$/u),
    );
  });

  it("hands back the call that unregisters the CommonJS hooks", () => {
    expect.hasAssertions();

    const unregister = registerTranspiler();

    expect(mocks.unregister).not.toHaveBeenCalled();

    unregister();

    expect(mocks.unregister).toHaveBeenCalledExactlyOnceWith();
  });
});
