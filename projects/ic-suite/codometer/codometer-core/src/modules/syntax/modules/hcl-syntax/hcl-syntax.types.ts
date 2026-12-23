// 🏷️ Types

/** A `name = value` line, spanning its whole value. */
export interface HclAttribute {
  end: number;
  name: string;
  start: number;
  type: "Attribute";
}

/** A `kind "label" { … }` block. */
export interface HclBlock {
  body: HclNode[];
  end: number;
  kind: string;
  labels: string[];
  start: number;
  type: "Block";
}

/** The tree of one source, rooted at the whole of it. */
export interface HclFile {
  body: HclNode[];
  end: number;
  start: number;
  type: "File";
}

/** What a body holds. */
export type HclNode = HclAttribute | HclBlock;

/** How far the parser has read into one source. */
export interface HclParseState {
  /** The attribute being read, and the closers its value awaits. */
  attribute: undefined | { closers: string[]; node: HclAttribute };
  /** The kind and labels, or name, read since the last statement. */
  head: HclToken[];
  /** The file, then each block still open inside it. */
  open: (HclBlock | HclFile)[];
  source: string;
}

/** One meaningful piece of source; punctuation includes the newline. */
export interface HclToken {
  end: number;
  kind: "heredoc" | "punctuation" | "string" | "word";
  start: number;
  text: string;
}
