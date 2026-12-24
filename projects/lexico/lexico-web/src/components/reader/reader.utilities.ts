import { notFound } from "@tanstack/react-router";

import { TextReaderDocument } from "../../graphql/generated/operations";
import { queryApi } from "../lexeme-card/lexeme-card.constants";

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
 * Finds a text and a page of its lines. Given a line, the page runs on until it includes that line.
 */
export async function findText(
  input: Readonly<GetTextInput>,
  pageSize: number,
): Promise<null | ReaderText> {
  const { after, line, slug } = input;
  const { text } = await queryApi(TextReaderDocument, {
    after: after ?? null,
    first: pageSize,
    slug,
    // A GraphQL Int stops at 2^31 - 1, and a URL may name any line.
    ...(line !== undefined && { throughIndex: Math.min(line, 2 ** 31 - 1) }),
  });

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
