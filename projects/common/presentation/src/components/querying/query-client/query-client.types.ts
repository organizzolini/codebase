import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import type * as z from "zod/mini";

// 🏷️ Types

/** What one operation is answered with: its envelope, and the request's status. */
export interface ApiAnswer {
  body: unknown;
  status: number;
}

/** Posts a typed document to one API, returning its data. */
export type QueryApi = <TResult, TVariables extends Record<string, unknown>>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
  read?: ReadOptions<TResult>,
) => Promise<TResult>;

/** How one read is checked and cancelled. */
export interface ReadOptions<TResult> {
  /** Whether it shares a request with reads started beside it, answered together. */
  isBatched?: boolean;
  schema?: undefined | z.core.$ZodType<TResult>;
  signal?: AbortSignal | undefined;
}

/** Sends one operation, written as JSON, for its answer. */
export type SendOperation = (
  operation: string,
  signal?: AbortSignal,
) => Promise<ApiAnswer | undefined>;

/** A batched operation not sent yet. */
export interface WaitingOperation {
  operation: string;
  resolve: (answer: Promise<ApiAnswer | undefined>) => void;
  signal: AbortSignal | undefined;
}
