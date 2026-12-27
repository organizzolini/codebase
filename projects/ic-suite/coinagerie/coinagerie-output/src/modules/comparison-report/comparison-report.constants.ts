import type { WordGroup } from "./comparison-report.types";
import type { ComparisonRow } from "./modules/comparison-layout/comparison-layout.types";
import type { WordListing } from "@coinagerie/interface";

// 🔐 Private Constants

/** What markdown or HTML would read as anything but text. */
const MARKUP = /[#&*<>@[\\\]_`|~\r\n]/gu;

/** A code span, kept whole, or one character of markup. */
const CODE_OR_MARKUP = /`[^`\r\n]+`|[#&*<>@[\\\]_`|~\r\n]/gu;

/** How many projects a list names before counting the rest. */
const NAMED_PROJECTS = 5;

/** The longest line of words before the next is started. */
const LINE_LIMIT = 300;

// 🔑 Public Constants

/** Text with every character of markup written as itself. */
const escapeText = (text: string): string =>
  text.replaceAll(
    MARKUP,
    (character) => `&#${String(character.codePointAt(0))};`,
  );

/** A definition as it reads: its code spans kept, everything else escaped. */
export const formatDefinition = (definition: string): string => {
  if (definition === "") return "_undefined_";

  const isPaired =
    !definition.includes("``") && definition.split("`").length % 2 === 1;

  return definition.replaceAll(isPaired ? CODE_OR_MARKUP : MARKUP, (match) =>
    match.length > 1 ? match : `&#${String(match.codePointAt(0))};`,
  );
};

/** A word, in bold as a glossary writes it. */
export const formatWord = (word: string): string => `**${escapeText(word)}**`;

/** Whether a project of the listings gives the word no definition. */
export const lacksDefinition = (listings: readonly WordListing[]): boolean =>
  listings.some(({ definition }) => definition === "");

/** The projects by name, a long list cut short. */
export const formatProjects = (projects: readonly string[]): string => {
  // HTML, since a code span cannot hold a backtick as text.
  const names: string[] = [];

  for (const project of projects.slice(0, NAMED_PROJECTS)) {
    names.push(`<code>${escapeText(project)}</code>`);
  }

  const named = names.join(", ");
  const rest = projects.length - NAMED_PROJECTS;

  return rest > 0 ? `${named} and ${String(rest)} more` : named;
};

/** Every project of the listings, sorted. */
export const projectsOf = (listings: readonly WordListing[]): string[] =>
  listings.flatMap(({ projects }) => projects).toSorted();

/** A row naming one word. */
export const toRow = (
  section: string,
  line: string,
  isOpen = false,
): ComparisonRow => ({ isOpen, line, section, words: 1 });

/** Adds a word to the group its line's start names. */
const addToGroup = (
  groups: Map<string, WordGroup>,
  head: string,
  word: string,
): void => {
  const group = groups.get(head) ?? { head, words: [] };
  group.words.push(formatWord(word));
  groups.set(head, group);
};

/** The words sharing each start of a line. */
export const groupWords = <Entry extends { readonly word: string }>(
  entries: readonly Entry[],
  describeHead: (entry: Entry) => string,
): ReadonlyMap<string, WordGroup> => {
  const groups = new Map<string, WordGroup>();

  for (const entry of entries) {
    addToGroup(groups, describeHead(entry), entry.word);
  }

  return groups;
};

/** Each group's words as rows, a long group over several. */
export const listGroupRows = (
  groups: ReadonlyMap<string, WordGroup>,
  section: string,
  isOpen = false,
): ComparisonRow[] =>
  [...groups.values()].flatMap(({ head, words }) => {
    const lines: string[][] = [];

    for (const word of words) {
      const line = lines.at(-1);

      if (line && [head, ...line, word].join(", ").length <= LINE_LIMIT) {
        line.push(word);
      } else {
        lines.push([word]);
      }
    }

    return lines.map((line) => ({
      isOpen,
      line: `- ${head}: ${line.join(", ")}`,
      section,
      words: line.length,
    }));
  });
