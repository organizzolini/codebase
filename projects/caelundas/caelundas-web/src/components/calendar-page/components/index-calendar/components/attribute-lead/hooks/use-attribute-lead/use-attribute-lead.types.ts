import type { AttributeLead } from "../../attribute-lead-icons.types";

// 🏷️ Types

/**
 * What leads an attribute's pill.
 */
export interface UseAttributeLeadResult {
  /**
   * Its symbol, else the icon its name implies, else its icon, else the generic one.
   */
  lead: AttributeLead;
}
