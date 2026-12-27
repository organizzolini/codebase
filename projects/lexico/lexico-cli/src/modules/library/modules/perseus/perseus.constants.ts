import { textCollection } from "@codebase/lexico-db";

import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";

import type { TeiCorpus } from "../tei-sources/tei-sources.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The Latin texts of the Perseus Digital Library. */
export const PERSEUS_CORPUS: TeiCorpus = {
  collection: textCollection.perseus,
  isText: (path) => path.endsWith(".xml") && path.includes("-lat"),
  repository: "PerseusDL/canonical-latinLit",
  source: LIBRARY_SOURCES.perseus,
};
