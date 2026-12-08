// 🔐 Private Constants

// 🔑 Public Constants

export const TITLE = "Select";

/** What the table's Select search asks for. */
export const COLUMNS_PLACEHOLDER = "Select...";

/** What the charts' Select search asks for. */
export const METRICS_PLACEHOLDER = "Select metrics";

/**
 * The columns every event has, with what each shows.
 */
export const COLUMN_OPTIONS = [
  {
    description: "The event's name.",
    icon: "text",
    id: "name",
    label: "Name",
  },
  {
    description: "When the event starts.",
    icon: "calendar-arrow-down",
    id: "start",
    label: "Start",
  },
  {
    description: "When the event ends.",
    icon: "calendar-arrow-up",
    id: "end",
    label: "End",
  },
  {
    description: "How long the event lasts.",
    icon: "timer",
    id: "duration",
    label: "Duration",
  },
] as const;
