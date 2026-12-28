// 🏷️ Types

/** A slug and how the site draws it, in menu order. */
export type EventFieldLook = readonly [
  string,
  Readonly<{ icon: string; note: string }>,
];

/** A column or sort as a menu draws it. */
export interface EventFieldOption {
  icon: string;
  name: string;
  note: string;
  slug: string;
}
