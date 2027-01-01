import type { ReactNode } from "react";

// 🏷️ Types

/** One card, and what tells it from the others. */
export interface ResultCard {
  key: string;
  node: ReactNode;
}

/** The layouts drawn as cards, in rows or in packed columns. */
export type ResultCardsLayout = "grid" | "list";
