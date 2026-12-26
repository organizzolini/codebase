import { PATH_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { COLOR_PALETTE } from "../../../../hooks/use-group-colorings/calendar-color-schemes.constants";
import { ATTRIBUTE_COLOR_PLACES } from "../../calendar-attribute-colors.constants";

import type { EventAttributeFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { UseAttributeColorsResult } from "./use-attribute-colors.types";

// 🧩 Hook

/**
 * Gives the color of an attribute's field: one for all its values; an unknown field takes the next color.
 */
export function useAttributeColors(): UseAttributeColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getAttributeColor };
}

// 🔏 Private Functions

/**
 * The color of an attribute's field.
 */
function getAttributeColor(attribute: EventAttributeFieldsFragment): string {
  const [field = ""] = attribute.path.split(PATH_SEPARATOR);
  const place =
    ATTRIBUTE_COLOR_PLACES.get(field) ??
    ATTRIBUTE_COLOR_PLACES.size + field.length;

  return String(COLOR_PALETTE[place % COLOR_PALETTE.length]);
}
