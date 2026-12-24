import {
  Equal,
  Landmark,
  Languages,
  Lightbulb,
  ListStart,
  ScanSearch,
  TextSearch,
} from "lucide-react";

import type { LexemeMatchKind } from "../../../../lexeme-card.types";
import type { LucideIcon } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

/** A matched word's language, as an icon and label. */
export const LANGUAGES: Readonly<
  Record<"english" | "latin", { hint: string; icon: LucideIcon; label: string }>
> = {
  english: {
    hint: "Matched an English translation",
    icon: Languages,
    label: "English match",
  },
  latin: {
    hint: "Matched a Latin word",
    icon: Landmark,
    label: "Latin match",
  },
};

/** How closely a word matched, as an icon and label. */
export const TYPES: Readonly<
  Record<
    "contains" | "exact" | "fuzzy" | "meaning" | "starts-with",
    { icon: LucideIcon; label: string }
  >
> = {
  contains: { icon: TextSearch, label: "Contains" },
  exact: { icon: Equal, label: "Exact match" },
  fuzzy: { icon: ScanSearch, label: "Fuzzy match" },
  meaning: { icon: Lightbulb, label: "Close in meaning" },
  "starts-with": { icon: ListStart, label: "Starts with" },
};

/** Ways a search can match a lexeme, with explanations. */
export const KINDS: Readonly<
  Record<
    LexemeMatchKind,
    {
      hint: string;
      language: "english" | "latin";
      type: "contains" | "exact" | "fuzzy" | "meaning" | "starts-with";
    }
  >
> = {
  contains: {
    hint: "A translation mentions what you searched for",
    language: "english",
    type: "contains",
  },
  enclitic: {
    hint: "A form of this word with an enclitic, such as -que, attached",
    language: "latin",
    type: "exact",
  },
  "exact-form": {
    hint: "An inflected form of this word",
    language: "latin",
    type: "exact",
  },
  "exact-lemma": {
    hint: "The lemma is exactly what you searched for",
    language: "latin",
    type: "exact",
  },
  fuzzy: {
    hint: "A lemma or form a few letters away from what you searched for",
    language: "latin",
    type: "fuzzy",
  },
  meaning: {
    hint: "A translation means something like what you searched for",
    language: "english",
    type: "meaning",
  },
  prefix: {
    hint: "The lemma starts with what you searched for",
    language: "latin",
    type: "starts-with",
  },
  "translation-exact": {
    hint: "A translation is exactly what you searched for",
    language: "english",
    type: "exact",
  },
  "translation-prefix": {
    hint: "A translation starts with what you searched for",
    language: "english",
    type: "starts-with",
  },
};
