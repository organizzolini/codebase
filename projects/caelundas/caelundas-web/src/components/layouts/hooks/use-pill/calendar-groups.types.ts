// 🏷️ Types

/**
 * Names a group: its id, its tag's id, and label.
 */
export interface CalendarGroupReference {
  id: string;
  /**
   * The tag's id, or null for the events that have no group.
   */
  key: null | string;
  label: string;
}
