import type { View } from "./views.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Views in menu order, each resolved against the catalog by slug. */
export const VIEWS: readonly View[] = [
  {
    name: "Perfect family",
    note: "The perfect, near-perfect and multi-perfect identities, biggest set first.",
    query: {
      grouping: { levels: ["perfection-family"] },
      sorting: { levels: [{ direction: "descending", slug: "count" }] },
    },
    slug: "perfect-family",
  },
  {
    name: "Aliquot fates",
    note: "Where each aliquot sequence ends, then how long it takes.",
    query: {
      grouping: { levels: ["aliquot-fate", "aliquot-length-value"] },
    },
    slug: "aliquot-fates",
  },
];
