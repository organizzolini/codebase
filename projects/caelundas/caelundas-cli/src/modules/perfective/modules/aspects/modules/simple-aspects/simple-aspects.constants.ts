import {
  majorAspects,
  minorAspects,
  specialtyAspects,
} from "../../aspects.constants";
import {
  symbolByMajorAspect,
  symbolByMinorAspect,
  symbolBySpecialtyAspect,
} from "../../symbol-aspects.constants";

import type { Aspect } from "../../aspects.types";
import type { SimpleAspectFamily } from "./simple-aspects.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every family of aspects between two bodies. */
export const SIMPLE_ASPECT_FAMILIES: readonly SimpleAspectFamily[] = [
  { aspects: majorAspects, aspectTag: "Major Aspect" },
  { aspects: minorAspects, aspectTag: "Minor Aspect" },
  { aspects: specialtyAspects, aspectTag: "Specialty Aspect" },
];

/** Each aspect's symbol, whichever family it is in. */
export const SYMBOL_BY_SIMPLE_ASPECT: Readonly<Record<Aspect, string>> = {
  ...symbolByMajorAspect,
  ...symbolByMinorAspect,
  ...symbolBySpecialtyAspect,
};
