import type { ComparisonRow } from "./comparison-layout.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Names the tool that wrote the report. */
export const HEADING = "## 🪙 Coinagerie";

/** The most rows a list shows unfolded. */
export const UNFOLDED_ROWS = 10;

/** How many words the rows name. */
export const sumWords = (rows: readonly ComparisonRow[]): number =>
  rows.reduce((total, { words }) => total + words, 0);

/** The line saying how many words were left out, when any were. */
export const noteLeftOut = (words: number): string[] =>
  words === 0
    ? []
    : [`_${String(words)} ${words === 1 ? "word" : "words"} left out to fit._`];

/** The rows' lines, one list. */
const joinLines = (rows: readonly ComparisonRow[]): string =>
  rows.map(({ line }) => line).join("\n");

/** The line saying that every word was left out. */
export const noteAllLeftOut = (rows: readonly ComparisonRow[]): string =>
  noteLeftOut(sumWords(rows)).join("");

/** A list, folded under its name when long. */
export const fold = (
  rows: readonly ComparisonRow[],
  section: string,
): string[] => {
  const list = joinLines(rows);

  if (rows.length === 0) return [];
  if (rows.length <= UNFOLDED_ROWS) return [list];

  return [
    `<details><summary>${section} (${String(sumWords(rows))} words)</summary>\n\n${list}\n\n</details>`,
  ];
};

/** The rows that stay in view. */
const listOpen = (rows: readonly ComparisonRow[]): string[] => {
  const open = rows.filter(({ isOpen }) => isOpen === true);

  return open.length === 0 ? [] : [joinLines(open)];
};

/** The other rows, folded when long. */
const listFolded = (
  rows: readonly ComparisonRow[],
  section: string,
): string[] =>
  fold(
    rows.filter(({ isOpen }) => isOpen !== true),
    section,
  );

/** A heading, the rows nobody may miss, then the others. */
export const renderSection = (
  rows: readonly ComparisonRow[],
  section: string,
): string[] => {
  const own = rows.filter((row) => row.section === section);

  return [`### ${section}`, ...listOpen(own), ...listFolded(own, section)];
};
