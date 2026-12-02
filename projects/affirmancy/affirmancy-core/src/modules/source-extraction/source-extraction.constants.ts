// ♟️ Constants

/** Injection token for the `SourceExtractor` the research module uses. */
export const SOURCE_EXTRACTOR = Symbol("SOURCE_EXTRACTOR");

/** Elements that start and end a line of text. */
export const BLOCK_ELEMENT_NAMES: ReadonlySet<string> = new Set([
  "ADDRESS",
  "ARTICLE",
  "ASIDE",
  "BLOCKQUOTE",
  "CAPTION",
  "DD",
  "DETAILS",
  "DIV",
  "DL",
  "DT",
  "FIELDSET",
  "FIGCAPTION",
  "FIGURE",
  "FOOTER",
  "FORM",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "HEADER",
  "HR",
  "LI",
  "MAIN",
  "OL",
  "P",
  "PRE",
  "SECTION",
  "TABLE",
  "TBODY",
  "TFOOT",
  "THEAD",
  "UL",
]);

/** Elements whose content is never text a reader sees. */
export const HIDDEN_ELEMENT_NAMES: ReadonlySet<string> = new Set([
  "NOSCRIPT",
  "SCRIPT",
  "STYLE",
  "TEMPLATE",
]);

/** Table cell elements, whose text is joined into one row. */
export const TABLE_CELL_ELEMENT_NAMES: ReadonlySet<string> = new Set([
  "TD",
  "TH",
]);

/** Heading elements, `H1` to `H6`, which start with that many `#`. */
export const HEADING_ELEMENT_PATTERN = /^H([1-6])$/u;

/** Between the cells of a table row. */
export const TABLE_CELL_SEPARATOR = " | ";

/** The name stored with each source: the extractor that made its text. */
export const READABILITY_EXTRACTOR_NAME = "readability";

/** DOM node types the text renderer reads. */
export const ELEMENT_NODE_TYPE = 1;
export const TEXT_NODE_TYPE = 3;

/** A run of whitespace, collapsed to one space. */
export const WHITESPACE_RUN = /\s+/gu;

/** Spaces left at the end of a line. */
export const SPACES_BEFORE_NEWLINE = /[ \t]+\n/gu;

/** Blank lines: more than one newline in a row. */
export const BLANK_LINE_RUN = /\n{2,}/gu;
