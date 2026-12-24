import { PATH_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { COLOR_PALETTE } from "../../../../hooks/use-group-colorings/calendar-color-schemes.constants";
import { TAG_FIELD_ORDER } from "../../calendar-tag-colors.constants";

import type { EventTagFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { UseTagColorsResult } from "./use-tag-colors.types";

// 🧩 Hook

/**
 * Gives the color of a tag's field: one for all its values; an unknown field takes the next color.
 */
export function useTagColors(): UseTagColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getTagColor };
}

// 🔏 Private Functions

/**
 * The color of a tag's field.
 */
function getTagColor(tag: EventTagFieldsFragment): string {
  const [field = ""] = tag.path.split(PATH_SEPARATOR);
  const position = TAG_FIELD_ORDER.indexOf(field);

  return String(
    COLOR_PALETTE[
      (position === -1 ? TAG_FIELD_ORDER.length + field.length : position) %
        COLOR_PALETTE.length
    ],
  );
}
