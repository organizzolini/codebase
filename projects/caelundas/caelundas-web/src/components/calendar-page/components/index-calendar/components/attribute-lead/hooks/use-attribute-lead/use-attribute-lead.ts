import { NAME_SEPARATOR } from "../../../../../../../calendar-frame/events-api.constants";
import { useIconName } from "../../../attribute-icon/hooks/use-icon-name/use-icon-name";
import {
  GENERIC_ATTRIBUTE_ICON,
  ICON_BY_ATTRIBUTE_NAME,
} from "../../attribute-lead-icons.constants";

import { useAttributeGlyph } from "./hooks/use-attribute-glyph/use-attribute-glyph";

import type { AttributeLead } from "../../attribute-lead-icons.types";
import type { UseAttributeLeadResult } from "./use-attribute-lead.types";

// 🧩 Hook

/**
 * Gives what leads a name: its symbol, else the icon its name implies, else its icon, else the generic attribute icon.
 */
export function useAttributeLead(
  icon: string | undefined,
  label: string,
  id?: string,
): UseAttributeLeadResult {
  // 🪝 Hooks
  const { file, glyph } = useAttributeGlyph(label, id);
  const { iconName } = useIconName(icon);

  // 🏗 Setup
  const named =
    ICON_BY_ATTRIBUTE_NAME[label.split(NAME_SEPARATOR).at(-1) ?? label];
  let lead: AttributeLead = {
    kind: "icon",
    value: iconName ?? GENERIC_ATTRIBUTE_ICON,
  };

  if (file !== undefined) {
    lead = { file, kind: "glyph", value: glyph ?? "" };
  } else if (glyph !== undefined) {
    lead = { kind: "glyph", value: glyph };
  } else if (named !== undefined) {
    lead = { kind: "icon", value: named };
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { lead };
}
