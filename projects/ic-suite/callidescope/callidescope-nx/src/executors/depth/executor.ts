// 🛠️ Utilities

import { resolveAddressService } from "../../plugin-context.utilities";

import type { AddressExecutorOptions } from "../../modules/address/address.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Prints every call stack above and below each named callable, resolved within the target's Nx scope.
 */
export default async function depthExecutor(
  options: AddressExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const addressService = await resolveAddressService();

  return await addressService.runExecutor({ context, kind: "depth", options });
}
