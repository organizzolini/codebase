import type { PlainEmptiness } from "./layout-empty.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Whole Tailwind class names for the empty card over the sky.
 */
export const SURFACE_CLASS_NAMES = {
  emptyCard: "bg-background",
} as const;

export const EMPTY_TITLES: Readonly<
  Record<PlainEmptiness, (period: string) => string>
> = {
  database: () => "No events yet",
  filter: () => "No events match the filters",
  match: (period) => `No events ${period}`,
};

export const EMPTY_DESCRIPTIONS: Readonly<
  Record<PlainEmptiness, (period: string) => string>
> = {
  database: () => "The events database is empty.",
  filter: (period) =>
    `Nothing ${period} passes the filters; change or clear them.`,
  match: (period) => `Nothing in the data falls ${period}.`,
};
