// 🔐 Private Constants

// 🔑 Public Constants

/** How much longer a subscription can be made to run. */
export const EXTENSIONS = [
  { label: "1 month", months: 1 },
  { label: "3 months", months: 3 },
  { label: "1 year", months: 12 },
] as const;

/** The zone notifications count days in, that of every event. */
export const NOTIFICATION_ZONE = "America/New_York";
