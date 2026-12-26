import type { WordGroup } from "./comparison-report.types";
import type { ComparisonRow } from "./modules/comparison-layout/comparison-layout.types";
import type {
  CoinagerieComparison,
  CreatedWord,
  DeletedWord,
  MovedWord,
  RedefinedWord,
  WordListing,
} from "@coinagerie/interface";

// 🔐 Private Constants

/** What markdown or HTML would read as anything but text. */
const MARKUP = /[#&*<>@[\\\]_`|~]/gu;

/** A code span, kept whole, or one character of markup. */
const CODE_OR_MARKUP = /`[^`]+`|[#&*<>@[\\\]_`|~]/gu;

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
const formatDefinition = (definition: string): string => {
  if (definition === "") return "_undefined_";

  const isPaired =
    !definition.includes("``") && definition.split("`").length % 2 === 1;

  return definition.replaceAll(isPaired ? CODE_OR_MARKUP : MARKUP, (match) =>
    match.length > 1 ? match : `&#${String(match.codePointAt(0))};`,
  );
};

/** A word, in bold as a glossary writes it. */
const formatWord = (word: string): string => `**${escapeText(word)}**`;

/** The projects by name, a long list cut short. */
const formatProjects = (projects: readonly string[]): string => {
  const named = `\`${projects.slice(0, NAMED_PROJECTS).join("`, `")}\``;
  const rest = projects.length - NAMED_PROJECTS;

  return rest > 0 ? `${named} and ${String(rest)} more` : named;
};

/** Every project of the listings, sorted. */
const projectsOf = (listings: readonly WordListing[]): string[] =>
  listings.flatMap(({ projects }) => projects).toSorted();

/** The definitions of a side, in an order of their own. */
const listDefinitions = (listings: readonly WordListing[]): string =>
  JSON.stringify(listings.map(({ definition }) => definition).toSorted());

/** Whether a moved word means the same where it went. */
const isUnchanged = ({ after, before }: MovedWord): boolean =>
  listDefinitions(after) === listDefinitions(before);

/** The note of the projects already listing a created word. */
const describeAlso = ({ alsoIn }: CreatedWord): string =>
  alsoIn.length === 0 ? "" : `also in ${formatProjects(alsoIn)}`;

/** Where a created word with no definition is. */
export const describeBarePlace = (entry: CreatedWord): string => {
  const note = ["undefined", describeAlso(entry)].filter(Boolean).join(", ");

  return `${formatProjects(projectsOf(entry.listings))} (${note})`;
};

/** Projects, their note, and the definition they give. */
const describeListing = (
  { definition, projects }: WordListing,
  note: string,
): string =>
  `in ${formatProjects(projects)}${note}: ${formatDefinition(definition)}`;

/** Definitions that differ, one line each. */
const describeListings = (listings: readonly WordListing[]): string => {
  let lines = "";

  for (const listing of listings) {
    lines += `\n  - ${describeListing(listing, "")}`;
  }

  return lines;
};

/** A created word with its definitions. */
const describeCreated = (entry: CreatedWord): string => {
  const also = describeAlso(entry);
  const note = also && ` (${also})`;
  const word = formatWord(entry.word);
  const [first] = entry.listings;

  return first && entry.listings.length === 1
    ? `- ${word} ${describeListing(first, note)}`
    : `- ${word}${note}:${describeListings(entry.listings)}`;
};

/** A row naming one word. */
const toRow = (
  section: string,
  line: string,
  isOpen = false,
): ComparisonRow => ({ isOpen, line, section, words: 1 });

/** Whether nothing defines a created word anywhere. */
const isBare = ({ listings }: CreatedWord): boolean =>
  listings.every(({ definition }) => definition === "");

/** A created word's own row, never folded while a definition is owed. */
const toCreatedRow = (entry: CreatedWord): ComparisonRow =>
  toRow(
    "Created",
    describeCreated(entry),
    entry.listings.some(({ definition }) => definition === ""),
  );

/** The projects a deleted word left. */
export const describeDeletedPlaces = ({ listings }: DeletedWord): string =>
  formatProjects(projectsOf(listings));

/** Where a moved word left and where it went. */
const describeRoute = ({ after, before }: MovedWord): string =>
  `${formatProjects(projectsOf(before))} → ${formatProjects(projectsOf(after))}`;

/** The route of a word that kept its meaning. */
export const describeSameRoute = (entry: MovedWord): string =>
  entry.after.every(({ definition }) => definition === "")
    ? `${describeRoute(entry)} (undefined)`
    : describeRoute(entry);

/** One side of a moved word's definitions, naming projects where they differ. */
const describeSide = (
  label: string,
  listings: readonly WordListing[],
): string =>
  listings
    .map(({ definition, projects }) => {
      const owners =
        listings.length > 1 ? ` (${formatProjects(projects)})` : "";

      return `\n  - ${label}${owners}: ${formatDefinition(definition)}`;
    })
    .join("");

/** A moved word whose definition changed with it. */
const toMovedRow = (entry: MovedWord): ComparisonRow => {
  const sides = [
    describeSide("before", entry.before),
    describeSide("after", entry.after),
  ].join("");

  return toRow(
    "Moved",
    `- ${formatWord(entry.word)}: ${describeRoute(entry)}${sides}`,
  );
};

/** One change before and after, after the projects it names. */
const describeChange = (
  { after, before }: RedefinedWord,
  place: string,
): string =>
  `\n  - ${place}before: ${formatDefinition(before)}\n  - ${place}after: ${formatDefinition(after)}`;

/** A word's changes of definition, naming the projects of each. */
const describeChanges = (
  changes: readonly [RedefinedWord, ...RedefinedWord[]],
): string => {
  const [first, ...others] = changes;

  return others.length === 0
    ? ` in ${formatProjects(first.projects)}:${describeChange(first, "")}`
    : `:${changes.map((change) => describeChange(change, `in ${formatProjects(change.projects)}, `)).join("")}`;
};

/** A redefined word's row. */
export const toRedefinedRow = (
  changes: readonly [RedefinedWord, ...RedefinedWord[]],
): ComparisonRow =>
  toRow(
    "Redefined",
    `- ${formatWord(changes[0].word)}${describeChanges(changes)}`,
  );

/** The changes of each word together. */
export const groupChanges = (
  redefined: readonly RedefinedWord[],
): [RedefinedWord, ...RedefinedWord[]][] => {
  const groups = new Map<string, [RedefinedWord, ...RedefinedWord[]]>();

  for (const change of redefined) {
    const group = groups.get(change.word);

    if (group) group.push(change);
    else groups.set(change.word, [change]);
  }

  return [...groups.values()];
};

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

/** The created words with a definition to show. */
const listDefined = (created: readonly CreatedWord[]): CreatedWord[] =>
  created.filter((entry) => !isBare(entry));

/** The created words that only need naming. */
export const listBare = (created: readonly CreatedWord[]): CreatedWord[] =>
  created.filter((entry) => isBare(entry));

/** A row for each created word with a definition to show. */
export const toCreatedRows = (
  created: readonly CreatedWord[],
): ComparisonRow[] => {
  const rows: ComparisonRow[] = [];

  for (const entry of listDefined(created)) rows.push(toCreatedRow(entry));

  return rows;
};

/** The moved words that mean what they did. */
export const listUnchanged = (moved: readonly MovedWord[]): MovedWord[] =>
  moved.filter((entry) => isUnchanged(entry));

/** A row for each moved word whose meaning changed. */
export const toMovedRows = (moved: readonly MovedWord[]): ComparisonRow[] => {
  const rows: ComparisonRow[] = [];

  for (const entry of moved) {
    if (!isUnchanged(entry)) rows.push(toMovedRow(entry));
  }

  return rows;
};

/** How many words each list holds. */
export const describeCounts = ({
  created,
  deleted,
  moved,
  redefined,
}: CoinagerieComparison): string => {
  const undefinedWords = created.filter(({ listings }) =>
    listings.some(({ definition }) => definition === ""),
  ).length;
  const counts = [
    [moved.length, "moved", ""],
    [new Set(redefined.map(({ word }) => word)).size, "redefined", ""],
    [
      created.length,
      "created",
      undefinedWords === 0 ? "" : ` (${String(undefinedWords)} undefined)`,
    ],
    [deleted.length, "deleted", ""],
  ] as const;

  return `**Words:** ${counts
    .filter(([count]) => count > 0)
    .map(([count, label, note]) => `${String(count)} ${label}${note}`)
    .join(" · ")}`;
};
