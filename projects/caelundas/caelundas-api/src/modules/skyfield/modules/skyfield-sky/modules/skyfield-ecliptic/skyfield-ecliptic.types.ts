import type { ZodiacSignDefinition } from "../../../../skyfield.types";
import type { SIGN_PORTIONS } from "./skyfield-ecliptic.constants";

// 🏷️ Types

/** The signs a query selects, and the portions of them it names. */
export interface SignSelection {
  portions: readonly (typeof SIGN_PORTIONS)[number][];
  selected: readonly ZodiacSignDefinition[];
}
