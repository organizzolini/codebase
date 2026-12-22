import _ from "lodash";

import { typedObjectKeys } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-keys.utilities";
import { symbolByQuadrupleAspect } from "../../../../symbol-aspects.constants";

import type { QuadrupleAspect } from "../../../../aspects.types";
import type { CompoundShape } from "../compound-shapes/compound-shapes.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Each quadruple pattern's name, as its events tag it. */
export const QUADRUPLE_ASPECT_NAMES: readonly string[] = typedObjectKeys(
  symbolByQuadrupleAspect,
).map((aspect) => _.startCase(aspect));

/** The quadruple patterns found by shape, each body in aspect to every other. */
export const QUADRUPLE_SHAPES: readonly CompoundShape<QuadrupleAspect>[] = [
  // 🪃 A yod at 0°, 60° and 210°, its apex opposed at 30°
  {
    edges: [
      [0, 1, "sextile"],
      [0, 2, "quincunx"],
      [1, 2, "quincunx"],
      [2, 3, "opposite"],
      [0, 3, "semisextile"],
      [1, 3, "semisextile"],
    ],
    focal: 2,
    name: "boomerang",
    size: 4,
  },
  // 🦋 Two squares bridged by a trine and a sextile: 0°, 90°, 210°, 300°
  {
    edges: [
      [0, 1, "square"],
      [1, 2, "trine"],
      [2, 3, "square"],
      [0, 3, "sextile"],
      [0, 2, "quincunx"],
      [1, 3, "quincunx"],
    ],
    name: "butterfly",
    size: 4,
  },
  // 🛏 Three sextiles in a row under an opposition: 0°, 60°, 120°, 180°
  {
    edges: [
      [0, 1, "sextile"],
      [1, 2, "sextile"],
      [2, 3, "sextile"],
      [0, 2, "trine"],
      [1, 3, "trine"],
      [0, 3, "opposite"],
    ],
    name: "cradle",
    size: 4,
  },
  // ⏳ Two oppositions joined by semisquare aspects: 0°, 45°, 180°, 225°
  {
    edges: [
      [0, 2, "opposite"],
      [0, 1, "semisquare"],
      [1, 3, "opposite"],
      [2, 3, "semisquare"],
      [1, 2, "sesquiquadrate"],
      [0, 3, "sesquiquadrate"],
    ],
    name: "hourglass",
    size: 4,
  },
  // 🚪 Two oppositions joined by sextiles and trines: 0°, 60°, 180°, 240°
  {
    edges: [
      [0, 2, "opposite"],
      [0, 1, "sextile"],
      [1, 3, "opposite"],
      [2, 3, "sextile"],
      [1, 2, "trine"],
      [0, 3, "trine"],
    ],
    name: "mystic rectangle",
    size: 4,
  },
];
