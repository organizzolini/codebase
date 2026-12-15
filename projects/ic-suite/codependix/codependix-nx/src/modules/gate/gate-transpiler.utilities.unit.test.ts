import { beforeEach, describe, expect, it, vi } from "vitest";

import { registerTranspiler } from "./gate-transpiler.utilities";
import { TRANSPILER_GLOBAL_KEY } from "./gate.constants";

/** What the mocked `require` hands the utility. */
const mocks = vi.hoisted(() => ({
  commonJs: vi.fn<() => void>(),
  register: vi.fn<(specifier: string, parentUrl: string) => void>(),
  unregister: vi.fn<() => void>(),
}));

vi.mock("node:module", () => ({
  createRequire: (): ((specifier: string) => unknown) => (specifier) => {
    if (specifier === "node:module") {
      return { register: mocks.register };
    }

    if (specifier === "@swc-node/register/register") {
      return {
        register: (): (() => void) => {
          mocks.commonJs();

          return mocks.unregister;
        },
      };
    }

    throw new Error(`unexpected require of ${specifier}`);
  },
}));

describe(registerTranspiler, () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Reflect.deleteProperty(globalThis, TRANSPILER_GLOBAL_KEY);
  });

  it("registers the swc loader from this plugin, not from the working directory", () => {
    expect.hasAssertions();

    registerTranspiler()();

    // The consumer's root need not expose the hooks this plugin depends on.
    expect(mocks.register).toHaveBeenCalledExactlyOnceWith(
      "@swc-node/register/esm",
      expect.stringMatching(/gate-transpiler\.utilities\.ts$/u),
    );
  });

  it("registers the swc loader once per process, however many runs open", () => {
    expect.hasAssertions();

    const releases = [registerTranspiler(), registerTranspiler()];

    registerTranspiler()();

    expect(mocks.register).toHaveBeenCalledTimes(1);

    for (const release of releases) {
      release();
    }
  });

  it("keeps the CommonJS hooks until the last overlapping run unregisters", () => {
    expect.hasAssertions();

    const first = registerTranspiler();
    const second = registerTranspiler();

    expect(mocks.commonJs).toHaveBeenCalledTimes(1);

    first();

    expect(mocks.unregister).not.toHaveBeenCalled();

    second();

    expect(mocks.unregister).toHaveBeenCalledTimes(1);
  });

  it("registers the CommonJS hooks again once every run has closed", () => {
    expect.hasAssertions();

    registerTranspiler()();
    registerTranspiler()();

    expect(mocks.commonJs).toHaveBeenCalledTimes(2);
    expect(mocks.unregister).toHaveBeenCalledTimes(2);
  });

  it("hands back the call that unregisters the CommonJS hooks", () => {
    expect.hasAssertions();

    const unregister = registerTranspiler();

    expect(mocks.unregister).not.toHaveBeenCalled();

    unregister();

    expect(mocks.unregister).toHaveBeenCalledExactlyOnceWith();
  });
});
