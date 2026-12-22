import _ from "lodash";

import { typedObjectKeys } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-keys.utilities";
import { symbolByTripleAspect } from "../../../../symbol-aspects.constants";

import type { TripleAspect } from "../../../../aspects.types";
import type { CompoundShape } from "../compound-shapes/compound-shapes.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Each triple pattern's name, as its events tag it. */
export const TRIPLE_ASPECT_NAMES: readonly string[] = typedObjectKeys(
  symbolByTripleAspect,
).map((aspect) => _.startCase(aspect));

/** The triple patterns found by shape: the hammer, focal at position 2. */
export const TRIPLE_SHAPES: readonly CompoundShape<TripleAspect>[] = [
  {
    edges: [
      [0, 1, "square"],
      [0, 2, "sesquiquadrate"],
      [1, 2, "sesquiquadrate"],
    ],
    focal: 2,
    name: "hammer",
    size: 3,
  },
];
