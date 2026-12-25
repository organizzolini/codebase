import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import type * as z from "zod/mini";

// 🏷️ Types

/** Posts a typed document to one API, returning its data. */
export type QueryApi = <TResult, TVariables extends Record<string, unknown>>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
  read?: ReadOptions<TResult>,
) => Promise<TResult>;

/** How one read is checked and cancelled. */
export interface ReadOptions<TResult> {
  schema?: undefined | z.core.$ZodType<TResult>;
  signal?: AbortSignal | undefined;
}
