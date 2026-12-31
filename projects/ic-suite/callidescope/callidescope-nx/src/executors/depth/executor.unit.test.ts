import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createExecutorContext } from "@codebase/testing";

import depthExecutor from "./executor";

import type { AddressService } from "../../modules/address/address.service";

/** The workspace configuration every run must name. */
const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

const addressService = createMock<AddressService>();

vi.mock("../../plugin-context.utilities", () => ({
  resolveAddressService: async (): Promise<AddressService> =>
    await Promise.resolve(addressService),
}));

describe(depthExecutor, () => {
  beforeEach(() => {
    vi.clearAllMocks();
    addressService.runExecutor.mockResolvedValue({ success: true });
  });

  it("delegates to the address service, asking for the depth lookup", async () => {
    expect.hasAssertions();

    const context = createExecutorContext({ projectName: "alpha" });
    const options = {
      addresses: ["src/foo.service.ts#FooService.bar"],
      configuration: CONFIGURATION_PATH,
    };

    await expect(depthExecutor(options, context)).resolves.toStrictEqual({
      success: true,
    });
    // The literal is the whole of this executor: passing the other one would
    // silently answer a different question.
    expect(addressService.runExecutor).toHaveBeenCalledWith({
      context,
      kind: "depth",
      options,
    });
  });
});
