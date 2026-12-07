// 🏷️ Types

import type { SubjectSeed } from "../subject/subject.types";

/** A body region, as seeded; `sign` names its ruler. */
export interface BodyRegionSeed extends SubjectSeed {
  readonly sign: string;
}
