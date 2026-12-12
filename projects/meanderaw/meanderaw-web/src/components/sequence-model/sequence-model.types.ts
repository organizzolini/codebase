// 🏷️ Types

/**
 * A field a level may group by: rows, columns or a characteristic.
 */
export interface GroupField extends PickerField {
  /** Whether it holds true or false, which the headers word as held. */
  type: "boolean" | "number";
}

/**
 * A field a picker offers, under its category.
 */
export interface PickerField {
  /** What the field is measured in, or empty for a field with no group. */
  category: string;
  description: string;
  /** What the link and the API name the field by. */
  key: string;
  label: string;
}
