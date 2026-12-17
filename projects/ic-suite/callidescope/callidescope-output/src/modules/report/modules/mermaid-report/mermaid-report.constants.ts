// 🔐 Private Constants

// 🔑 Public Constants

/** Opens every diagram left to right, the way a stack reads. */
export const MERMAID_FLOWCHART_HEADER = "flowchart LR";

/** Callables a diagram draws, since GitHub caps mermaid at 50,000 characters. */
export const MAXIMUM_DIAGRAM_NODES = 300;

/** Prefix of every generated node identifier. */
export const DIAGRAM_NODE_PREFIX = "n";

/** What mermaid would read as syntax inside a node label. */
export const MERMAID_LABEL_ESCAPES: ReadonlyMap<string, string> = new Map([
  ["<", "#lt;"],
  [">", "#gt;"],
  ['"', "#quot;"],
]);
