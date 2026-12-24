import type { LoadedLibrary } from "../../library.types";
import type { epigraphikDatenbankRecordSchema } from "./epigraphik-datenbank-clauss-slaby.constants";
import type { Author, Text } from "@codebase/lexico-db";
import type { z } from "zod";

// 🏷️ Types

/** The record numbers that bound a scrape, both included. */
export interface EdcsRange {
  end?: number;
  start?: number;
}

/** What one run loads, plus its running counts. */
export interface EdcsRun {
  author: Author;
  authorSlug: string;
  booksMap: Map<string, Text>;
  library: LoadedLibrary;
  missing: Record<string, number>;
  options: undefined | { text?: string };
  records: number;
}

/**
 * JSON payload returned by the EDCS query endpoint.
 */
export interface EpigraphikDatenbankChunkResponse {
  data: unknown[];
}

/** The validated shape of one EDCS record. */
export type EpigraphikDatenbankRecord = z.infer<
  typeof epigraphikDatenbankRecordSchema
>;
