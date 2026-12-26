// 🏷️ Types

/**
 * Names a group: its id, its attribute's id, and label.
 */
export interface CalendarGroupReference {
  id: string;
  /**
   * The attribute's id, or null for the events that have no group.
   */
  key: null | string;
  label: string;
}
