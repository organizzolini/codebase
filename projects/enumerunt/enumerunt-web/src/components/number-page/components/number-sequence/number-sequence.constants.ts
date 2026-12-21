// 🔐 Private Constants

// 🔑 Public Constants

/** What each way a sequence can end reads as. */
export const ENDING_LABELS: Readonly<Partial<Record<string, string>>> = {
  "beyond-range": "Leaves the stored range",
  missing: "No stored next term",
  repeat: "Repeats",
};
