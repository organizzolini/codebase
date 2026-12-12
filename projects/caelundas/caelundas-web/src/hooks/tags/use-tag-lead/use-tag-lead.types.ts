import type { TagLead } from "../../../components/events/tag-lead/tag-lead-icons.types";

// 🏷️ Types

/**
 * What leads a tag's pill.
 */
export interface UseTagLeadResult {
  /**
   * Its symbol, else the icon its name implies, else its icon, else the generic one.
   */
  lead: TagLead;
}
