// 🔐 Private Constants

// 🔑 Public Constants

/** The relation each selectable attribute reads; the rest are columns. */
export const SELECTED_RELATIONS = {
  "inflected-forms": "forms",
  inflection: "inflection",
  "principal-parts": "principalParts",
  pronunciation: "pronunciations",
  translations: "translations",
} as const;
