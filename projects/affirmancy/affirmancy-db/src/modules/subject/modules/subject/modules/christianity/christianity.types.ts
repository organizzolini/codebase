// 🏷️ Types

import type { SubjectSeed } from "../../../../subject.types";

/** An angelic choir, as seeded, naming its angelic choir sphere. */
export interface AngelicChoirSeed extends SubjectSeed {
  readonly angelicChoirSphere: string;
  readonly latinName: string;
}

/** A sin, as seeded; `virtue` names the virtue opposing it. */
export interface SinSeed extends SubjectSeed {
  readonly latinName: string;
  readonly virtue: string;
}

/** A virtue, as seeded. */
export interface VirtueSeed extends SubjectSeed {
  readonly latinName: string;
}
