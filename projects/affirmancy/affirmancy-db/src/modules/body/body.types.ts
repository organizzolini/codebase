// 🏷️ Types

import type { SubjectSeed } from "../subject/subject.types";

/** A body region, as seeded; `sign` is the name of the sign that rules it. */
export interface BodyRegionSeed extends SubjectSeed {
  readonly sign: string;
}
