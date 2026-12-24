import { notFound } from "@tanstack/react-router";

import { TextReaderDocument } from "../../graphql/generated/operations";
import { readApi } from "../lexeme-card/lexeme-card.utilities";

import { READER_PAGE_SIZE, TEXT_TIME_LIMIT } from "./reader.constants";

import type { GetTextInput, LineConnection, ReaderText } from "./reader.types";

// 🌎 Public Functions

/**
 * Makes the router answer not found, for a loader that has no text to show.
 */
export function failNotFound(): never {
  notFound({ throw: true });
  throw new Error("notFound did not throw");
}

/**
 * Reads a text and a page of its lines, or null for an unknown text. Given a line, the page runs on until it includes that line.
 */
export async function getText(
  input: Readonly<GetTextInput>,
  signal?: AbortSignal,
): Promise<null | ReaderText> {
  const { after, line, slug } = input;
  const { text } = await readApi(
    TextReaderDocument,
    {
      after: after ?? null,
      first: READER_PAGE_SIZE,
      slug,
      // A GraphQL Int stops at 2^31 - 1, and a URL may name any line.
      ...(line !== undefined && { throughIndex: Math.min(line, 2 ** 31 - 1) }),
    },
    { signal, subject: "The library", timeLimit: TEXT_TIME_LIMIT },
  );

  return text;
}

/**
 * Appends a later page of lines to the lines loaded so far.
 */
export function mergeLines(
  loaded: LineConnection,
  next: LineConnection,
): LineConnection {
  return {
    edges: [...loaded.edges, ...next.edges],
    pageInfo: next.pageInfo,
  };
}

// 🔏 Private Functions
