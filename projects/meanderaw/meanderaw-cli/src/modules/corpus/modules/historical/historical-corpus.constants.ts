import { HISTORICAL_CORPUS_1 } from "./modules/historical-corpus-1-to-6/historical-corpus-1.constants";
import { HISTORICAL_CORPUS_2 } from "./modules/historical-corpus-1-to-6/historical-corpus-2.constants";
import { HISTORICAL_CORPUS_3 } from "./modules/historical-corpus-1-to-6/historical-corpus-3.constants";
import { HISTORICAL_CORPUS_4 } from "./modules/historical-corpus-1-to-6/historical-corpus-4.constants";
import { HISTORICAL_CORPUS_5 } from "./modules/historical-corpus-1-to-6/historical-corpus-5.constants";
import { HISTORICAL_CORPUS_6 } from "./modules/historical-corpus-1-to-6/historical-corpus-6.constants";
import { HISTORICAL_CORPUS_7 } from "./modules/historical-corpus-7-to-11/historical-corpus-7.constants";
import { HISTORICAL_CORPUS_8 } from "./modules/historical-corpus-7-to-11/historical-corpus-8.constants";
import { HISTORICAL_CORPUS_9 } from "./modules/historical-corpus-7-to-11/historical-corpus-9.constants";
import { HISTORICAL_CORPUS_10 } from "./modules/historical-corpus-7-to-11/historical-corpus-10.constants";
import { HISTORICAL_CORPUS_11 } from "./modules/historical-corpus-7-to-11/historical-corpus-11.constants";

import type { CorpusEntry } from "../../corpus.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every drawing the repository committed, one entry per Code. */
export const HISTORICAL_CORPUS: readonly CorpusEntry[] = [
  ...HISTORICAL_CORPUS_1,
  ...HISTORICAL_CORPUS_2,
  ...HISTORICAL_CORPUS_3,
  ...HISTORICAL_CORPUS_4,
  ...HISTORICAL_CORPUS_5,
  ...HISTORICAL_CORPUS_6,
  ...HISTORICAL_CORPUS_7,
  ...HISTORICAL_CORPUS_8,
  ...HISTORICAL_CORPUS_9,
  ...HISTORICAL_CORPUS_10,
  ...HISTORICAL_CORPUS_11,
];
