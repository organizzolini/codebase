// 🌎 Public Functions

/**
 * The order of two texts by code unit: negative, zero or positive.
 */
export function compareText(left: string, right: string): number {
  return Number(left > right) - Number(left < right);
}
