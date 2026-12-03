import { partOfSpeechEnumValues } from "@codebase/lexico-db";

// ♟️ Constants

export const skipPOS = new Set<string>(["letter"]);
export const validPOS = new Set<string>(partOfSpeechEnumValues);
