import type { MeasuredNode } from "@codependix/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** Names the tool that wrote the report. */
export const HEADING = "## 🕸️ Codependix";

/** Says what the report's words mean, to a reader new to them. */
export const LEGEND =
  "_`a → b` means a imports or depends on b. A cycle is a set where each reaches every other through such arrows._";

/** The longest section shown unfolded. */
export const UNFOLDED_ROWS = 10;

/** The graphs in report order, their section titles and node nouns. */
export const GRAPH_TITLES = [
  ["nxProjects", "Nx project dependencies", "Nx projects"],
  ["nestjsModules", "NestJS module imports", "NestJS modules"],
  ["fileImports", "File imports", "files"],
] as const;

/** A count of nothing is left out, as is a line counting only nothing. */
export const describeCounts = (
  title: string,
  counts: readonly (readonly [number, string])[],
): string[] => {
  const moved = counts
    .filter(([count]) => count > 0)
    .map(([count, word]) => `${String(count)} ${word}`);

  return moved.length === 0 ? [] : [`**${title}:** ${moved.join(" · ")}`];
};

/** The project a file belongs to. */
export const ownerOf = ({ project }: MeasuredNode): string => project ?? "";
