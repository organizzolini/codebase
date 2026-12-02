// 🏷️ Types

import type { SubjectSeed } from "../subject/subject.types";

/** An angelic choir, as seeded; `sphere` is the name of its sphere. */
export interface AngelicChoirSeed extends SubjectSeed {
  readonly latinName: string;
  readonly sphere: string;
}

/** A sin, as seeded; `virtue` is the name of the virtue that opposes it. */
export interface SinSeed extends SubjectSeed {
  readonly latinName: string;
  readonly virtue: string;
}

/** A virtue, as seeded. */
export interface VirtueSeed extends SubjectSeed {
  readonly latinName: string;
}
