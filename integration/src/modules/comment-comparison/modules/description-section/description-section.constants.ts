// 🔐 Private Constants

/** A fenced code block, to the end where it is left open. */
const FENCED_BLOCK = String.raw`(?:^[ \t]*(?<mark>\x60{3,}|~{3,})[\s\S]*?(?:^[ \t]*\k<mark>[\x60~]*[ \t]*\r?$|(?![\s\S])))`;

// 🔑 Public Constants

/** Matches a fence, to keep, or a tool's old blocks, to cut. */
export const buildSectionPattern = (tool: string): RegExp => {
  // No block holds another start line or a fence, so no text between is lost.
  const start = String.raw`<!-- ${tool}-changes:start -->\r?$`;
  const within = String.raw`(?:(?!^${start}|^[ \t]*(?:\x60{3}|~{3}))[\s\S])*?`;
  const block = String.raw`^${start}${within}^<!-- ${tool}-changes:end -->\r?$(?:\r?\n)*`;

  return new RegExp(String.raw`${FENCED_BLOCK}|(?:\r?\n)*(?:${block})+`, "gmu");
};

/** Reports the old section gone. */
export const removedMessage = (tool: string): string =>
  `🧹 Removed the old ${tool} section from the description.`;

/** Warns that a read-only token left the old section. */
export const refusedMessage = (tool: string, reason: string): string =>
  `::warning::Could not remove the old ${tool} section from the description: ${reason}`;

/** Reports any other failure to remove the old section. */
export const failedMessage = (tool: string, reason: string): string =>
  `❌ Removing the old ${tool} section from the description failed: ${reason}`;
