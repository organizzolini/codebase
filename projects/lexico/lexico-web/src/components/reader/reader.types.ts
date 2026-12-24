import type { TextReaderQuery } from "../../graphql/generated/operations";
import type { readerSearchSchema } from "./reader.constants";
import type * as z from "zod/mini";

// 🏷️ Types

/** A size the reader's text can be set to. */
export type FontSize = "large" | "medium" | "small";

/** What getText is called with. */
export interface GetTextInput {
  after?: string | undefined;
  line?: number | undefined;
  slug: string;
}

/** A connection of lines, as the reader accumulates them. */
export type LineConnection = ReaderText["lines"];

/** The occurrence a history entry points at, which the reader highlights. */
export interface ReaderFocus {
  line: number;
  token: number;
  word: string;
}

/** One line with its tokens. */
export type ReaderLineNode = LineConnection["edges"][number]["node"];

/** A text the reader links to. */
export type ReaderLink = NonNullable<ReaderText["parentText"]>;

/** The search parameters the reader's URL carries. */
export type ReaderSearch = z.infer<typeof readerSearchSchema>;

/** One text with a page of its lines, as the reader shows it. */
export type ReaderText = NonNullable<TextReaderQuery["text"]>;
