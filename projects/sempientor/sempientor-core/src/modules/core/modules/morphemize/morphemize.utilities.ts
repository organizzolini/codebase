import {
  DECOMPOSITION_TEMPLATES,
  MIN_MORPHEMES,
  MORPHEMIZE_LANGUAGE,
  morphemizeEntrySchema,
} from "./morphemize.constants";

import type {
  Decomposition,
  MorphemizeEntry,
  MorphemizeSummary,
  ParsedMorphemizeLine,
  Piece,
  ResolvedTemplate,
  Slot,
} from "./morphemize.types";

// 🌎 Public Functions

/** The two runs' counts added; the resume point stays the first's. */
export function addMorphemizeSummaries(
  first: MorphemizeSummary,
  second: MorphemizeSummary,
): MorphemizeSummary {
  return {
    decomposed: first.decomposed + second.decomposed,
    entriesRead: first.entriesRead + second.entriesRead,
    linesRead: first.linesRead + second.linesRead,
    malformed: first.malformed + second.malformed,
    morphemizationsWritten:
      first.morphemizationsWritten + second.morphemizationsWritten,
    otherLanguage: first.otherLanguage + second.otherLanguage,
    partsWritten: first.partsWritten + second.partsWritten,
    resumedFrom: first.resumedFrom,
    unmatched: first.unmatched + second.unmatched,
    unmorphemized: first.unmorphemized + second.unmorphemized,
  };
}

/** Maps one stream line to its kind; invalid lines are `malformed`, never errors. */
export function parseMorphemizeLine(line: string): ParsedMorphemizeLine {
  if (line.trim() === "") {
    return { kind: "blank" };
  }

  const entry = readEntry(line);

  if (entry === undefined) {
    return { kind: "malformed" };
  }

  if (entry.lang_code !== MORPHEMIZE_LANGUAGE) {
    return { kind: "other-language" };
  }

  return {
    kind: "word",
    word: {
      decompositions: readDecompositions(entry),
      etymologyNumber: entry.etymology_number ?? 0,
      language: entry.lang_code,
      lemma: entry.word,
      partOfSpeech: entry.pos,
    },
  };
}

/**
 * The distinct decompositions the entry's own-language templates state. One that
 * spells a piece of another is that piece's own analysis, so it is dropped.
 */
export function readDecompositions(entry: MorphemizeEntry): Decomposition[] {
  const distinct = new Map<string, Decomposition>();

  for (const template of entry.etymology_templates ?? []) {
    const resolved = resolveTemplate(template.name, template.args);
    const pieces =
      resolved?.language === entry.lang_code
        ? piecesOf(resolved.shape, resolved.arguments)
        : undefined;

    if (pieces !== undefined) {
      distinct.set(JSON.stringify(pieces), pieces);
    }
  }

  const all = [...distinct.values()];

  return all.filter(
    (decomposition) =>
      !all.some(
        (other) =>
          other !== decomposition &&
          other.some(
            ({ form }) => form.toLowerCase() === spelling(decomposition),
          ),
      ),
  );
}

/** The total of `numbers`. */
export function sum(numbers: number[]): number {
  return numbers.reduce((total, number) => total + number, 0);
}

// 🔏 Private Functions

/** The kind an `affix` template's hyphens give a piece of `argument`. */
function affixKind(argument: string): Piece["kind"] {
  const start = argument.startsWith("-");
  const end = argument.endsWith("-");

  if (start && end) {
    return "interfix";
  }

  if (start) {
    return "suffix";
  }

  return end ? "prefix" : "root";
}

/** A template argument as a form: qualifiers like `<id:x>` and hyphens removed. */
function cleanForm(argument: string): string {
  return unqualified(argument)
    .trim()
    .replaceAll(/^-+|-+$/gu, "");
}

/** A confix's first argument is prefix-like, its last suffix-like and any between a root. */
function confixKind(index: number, last: number): Piece["kind"] {
  if (index === 0) {
    return "prefix";
  }

  return index === last ? "suffix" : "root";
}

/** The kind of the piece at `index` of `last + 1` arguments in a template of `shape`. */
function kindOf(shape: string, slot: Slot): Piece["kind"] {
  const kinds = slotKinds()[shape];

  return kinds === undefined ? "root" : kinds(slot);
}

/** The ordered pieces a template of `shape` states, or undefined when it is not a decomposition. */
function piecesOf(shape: string, args: string[]): Decomposition | undefined {
  const pieces = args.map((argument, index) => ({
    form: cleanForm(argument),
    kind: kindOf(shape, { argument, index, last: args.length - 1 }),
  }));

  return pieces.length < MIN_MORPHEMES || pieces.some(({ form }) => form === "")
    ? undefined
    : pieces;
}

/** The positional arguments from `first` on, up to the first one missing. */
function positionalFrom(args: Record<string, string>, first: number): string[] {
  const found: string[] = [];
  let index = first;
  let value = args[String(index)];

  while (value !== undefined) {
    found.push(value);
    index += 1;
    value = args[String(index)];
  }

  return found;
}

/** The validated entry, or undefined when the line is not JSON or not an entry. */
function readEntry(line: string): MorphemizeEntry | undefined {
  try {
    const parsed = morphemizeEntrySchema.safeParse(JSON.parse(line));

    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/** The template's shape, language and positional arguments, or undefined when it is not a decomposition. */
function resolveTemplate(
  name: string,
  args: Record<string, string>,
): ResolvedTemplate | undefined {
  const shape = shapeOf(name, args);
  const language = args["1"];

  return shape === undefined || language === undefined
    ? undefined
    : {
        arguments: positionalFrom(args, name === "ety" ? 3 : 2),
        language,
        shape,
      };
}

/** The template's name, with `ety` naming its template in its second argument as `:name`. */
function shapeOf(
  name: string,
  args: Record<string, string>,
): string | undefined {
  const raw = name === "ety" ? args["2"] : name;

  if (raw === undefined || (name === "ety" && !raw.startsWith(":"))) {
    return undefined;
  }

  return DECOMPOSITION_TEMPLATES[raw.replace(/^:/u, "")];
}

/** Each shape's rule for the kind of an argument at its place. */
function slotKinds(): Record<string, (slot: Slot) => Piece["kind"]> {
  return {
    affix: ({ argument }) => affixKind(unqualified(argument)),
    circumfix: ({ index, last }) =>
      index === 0 || index === last ? "circumfix" : "root",
    compound: ({ argument }) => affixKind(unqualified(argument)),
    confix: ({ index, last }) => confixKind(index, last),
    infix: ({ index }) => (index === 0 ? "root" : "infix"),
    prefix: ({ index, last }) => (index === last ? "root" : "prefix"),
    suffix: ({ index }) => (index === 0 ? "root" : "suffix"),
  };
}

/** The decomposition's pieces joined into the word they spell, lowercase. */
function spelling(decomposition: Decomposition): string {
  return decomposition.map(({ form }) => form.toLowerCase()).join("");
}

/** The argument without a trailing qualifier such as `<id:negative>`. */
function unqualified(argument: string): string {
  return argument.replace(/<.*$/u, "");
}
