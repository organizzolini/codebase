import * as z from "zod/mini";

import { toQueryInput } from "@codebase/presentation";

import {
  LibraryFacetDocument,
  LibraryTextsDocument,
} from "../../../../graphql/generated/operations";
import { READ_TIME_LIMIT } from "../../../lexeme-card/lexeme-card.constants";
import { readApi } from "../../../lexeme-card/lexeme-card.utilities";

import type { QueryInput } from "../../../../graphql/generated/operations";
import type { LibraryText } from "../../library-page.types";
import type { UseLibraryReadsResult } from "./use-library-reads.types";
import type {
  QueryFacetAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the library's pages of headings and texts.
 */
export function useLibraryReads(): UseLibraryReadsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { readFacet, readRows };
}

// 🔏 Private Functions

/** One page of the headings at a path. */
async function readFacet(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryFacetAnswer> {
  const {
    libraryFacetByPath: [page],
  } = await readApi(
    LibraryFacetDocument,
    {
      metrics: [...(query.selecting?.metrics ?? [])],
      paths: [[...path]],
      query: toApiQuery(query),
    },
    {
      signal: read.signal,
      subject: "The library",
      timeLimit: READ_TIME_LIMIT,
    },
  );

  // A text is of one work, so a work, and all under it, counts just the one.
  const headings = (page?.headings ?? []).map((heading) =>
    [...path, heading.filter].some((step) => step.startsWith("work/"))
      ? {
          ...heading,
          metrics: heading.metrics.filter(({ slug }) => slug !== "works"),
        }
      : heading,
  );

  return {
    headings,
    total: page?.pageInfo.total ?? 0,
  };
}

/** One page of the texts at a path. */
async function readRows(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryRowsAnswer<LibraryText>> {
  const {
    libraryTextsByPath: [page],
  } = await readApi(
    LibraryTextsDocument,
    { paths: [[...path]], query: toApiQuery(query) },
    {
      signal: read.signal,
      subject: "The library",
      timeLimit: READ_TIME_LIMIT,
    },
  );

  return { rows: page?.texts ?? [], total: page?.pageInfo.total ?? 0 };
}

/** The API's query for a page. */
function toApiQuery(state: QueryState): QueryInput {
  return z.custom<QueryInput>().parse(toQueryInput(state));
}
