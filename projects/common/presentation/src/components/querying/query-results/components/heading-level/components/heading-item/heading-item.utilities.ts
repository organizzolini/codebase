import { DECIMAL_PLACES } from "./heading-item.constants";

// 🌎 Public Functions

/** A value as text, a decimal rounded, or a dash when it is not known. */
export function formatValue(value: null | number | undefined): string {
  return value === null || value === undefined
    ? "—"
    : String(Number(value.toFixed(DECIMAL_PLACES)));
}

// 🔏 Private Functions
