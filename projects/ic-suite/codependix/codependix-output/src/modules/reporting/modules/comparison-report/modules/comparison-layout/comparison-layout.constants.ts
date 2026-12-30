// 🔐 Private Constants

// 🔑 Public Constants

/** Names the tool that wrote the report. */
export const HEADING = "## 🕸️ Codependix";

/** Says what the report's words mean, to a reader new to them. */
export const LEGEND =
  "_Each line names what imports or depends on others, then what it gained and lost. A cycle is a set where each reaches every other through its dependencies._";

/** The longest line left unnested. */
export const LINE_LIMIT = 300;

/** The longest list shown unfolded. */
export const UNFOLDED_ROWS = 10;
