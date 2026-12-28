import { textCollection } from "@codebase/lexico-db";

import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";

import type { TeiCorpus } from "../tei-sources/tei-sources.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The Corpus Scriptorum Ecclesiasticorum Latinorum of Open Greek and Latin. */
export const CSEL_CORPUS: TeiCorpus = {
  collection: textCollection.csel,
  defaultNames: { author: "Unknown Author", title: "Unknown Title" },
  isText: (path) =>
    path.startsWith("data/") &&
    path.endsWith(".xml") &&
    !path.endsWith("__cts__.xml"),
  repository: "OpenGreekAndLatin/csel-dev",
  source: LIBRARY_SOURCES.csel,
};
