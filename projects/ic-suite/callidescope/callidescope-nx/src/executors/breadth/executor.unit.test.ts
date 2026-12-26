import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import breadthExecutor from "./executor";

import type { AddressService } from "../../modules/address/address.service";
import type { ExecutorContext } from "@nx/devkit";

/** The workspace configuration every run must name. */
const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

const addressService = createMock<AddressService>();

vi.mock("../../plugin-context.utilities", () => ({
  resolveAddressService: async (): Promise<AddressService> =>
    await Promise.resolve(addressService),
}));

/** A minimal executor context, built literally so nothing is cast. */
function buildContext(): ExecutorContext {
  return {
    cwd: "/workspace",
    isVerbose: false,
    nxJsonConfiguration: {},
    projectGraph: { dependencies: {}, nodes: {} },
    projectName: "alpha",
    projectsConfigurations: { projects: {}, version: 2 },
    root: "/workspace",
  };
}

describe(breadthExecutor, () => {
  beforeEach(() => {
    vi.clearAllMocks();
    addressService.runExecutor.mockResolvedValue({ success: true });
  });

  it("delegates to the address service, asking for the breadth lookup", async () => {
    expect.hasAssertions();

    const context = buildContext();
    const options = {
      addresses: ["src/foo.service.ts#FooService.bar"],
      configuration: CONFIGURATION_PATH,
    };

    await expect(breadthExecutor(options, context)).resolves.toStrictEqual({
      success: true,
    });
    // The literal is the whole of this executor: passing the other one would
    // silently answer a different question.
    expect(addressService.runExecutor).toHaveBeenCalledWith({
      context,
      kind: "breadth",
      options,
    });
  });
});
