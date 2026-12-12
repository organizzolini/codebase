import {
  GENERIC_TAG_ICON,
  ICON_BY_TAG_NAME,
} from "../../../components/tags/tag-lead/tag-lead-icons.constants";

import { useIconName } from "./hooks/use-icon-name/use-icon-name";
import { useTagGlyph } from "./hooks/use-tag-glyph/use-tag-glyph";

import type { TagLead } from "../../../components/tags/tag-lead/tag-lead-icons.types";
import type { UseTagLeadResult } from "./use-tag-lead.types";

// 🧩 Hook

/**
 * Gives what leads a name: its symbol, else the icon its name implies, else its icon, else the generic tag icon.
 */
export function useTagLead(
  icon: string | undefined,
  label: string,
): UseTagLeadResult {
  // 🪝 Hooks
  const { glyph } = useTagGlyph(label);
  const { iconName } = useIconName(icon);

  // 🏗 Setup
  const named = ICON_BY_TAG_NAME[label.split(" / ").at(-1) ?? label];
  let lead: TagLead = { kind: "icon", value: iconName ?? GENERIC_TAG_ICON };

  if (glyph !== undefined) {
    lead = { kind: "glyph", value: glyph };
  } else if (named !== undefined) {
    lead = { kind: "icon", value: named };
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { lead };
}
