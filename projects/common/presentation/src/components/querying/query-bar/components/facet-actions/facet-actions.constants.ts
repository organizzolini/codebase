import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";

import { ANY_WORDS } from "../attribute-menu/components/value-panel/value-panel.constants";

import type { QueryOperator } from "../../query-bar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** A calendar day, as a rule holds it. */
export const DAY = /^\d{4}-\d{2}-\d{2}$/u;

/** The comparisons whose one value is the most that matches. */
export const UPPER_BOUNDS: ReadonlySet<QueryOperator> = new Set([
  "AT_MOST",
  "LESS_THAN",
]);

/** The moves, which in a sheet are up and down. */
export const MOVES = {
  down: { icon: ArrowDown, label: "Move down" },
  left: { icon: ArrowLeft, label: "Move left" },
  right: { icon: ArrowRight, label: "Move right" },
  up: { icon: ArrowUp, label: "Move up" },
} as const;

/** What each comparison over picked values reads as, negated ones marked. */
export const PICKING_WORDS: Readonly<Record<string, string>> = {
  ...ANY_WORDS,
  ALL_OF: "is all of",
  IS: "is any of",
  "not:ALL_OF": "is not all of",
  "not:IS": "is none of",
};
