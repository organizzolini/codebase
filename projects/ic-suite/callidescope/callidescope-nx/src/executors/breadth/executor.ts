// 🛠️ Utilities

import { resolveAddressService } from "../../plugin-context.utilities";

import type { AddressExecutorOptions } from "../../modules/address/address.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Prints each named callable's direct callers and callees, resolved within the target's Nx scope.
 */
export default async function breadthExecutor(
  options: AddressExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const addressService = await resolveAddressService();

  return await addressService.runExecutor({
    context,
    kind: "breadth",
    options,
  });
}
