import {
  symbolByQuadrupleAspect,
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
  symbolByTripleAspect,
} from "../../../../symbol-aspects.constants";

import type { CompoundPattern } from "./compound-patterns.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every compound pattern of three to six bodies, declared by its shape. */
export const COMPOUND_PATTERNS: readonly CompoundPattern[] = [
  // △ Three bodies 120° apart
  {
    aspectTag: "Triple Aspect",
    edges: [
      [0, 1, "trine"],
      [0, 2, "trine"],
      [1, 2, "trine"],
    ],
    name: "grand trine",
    size: 3,
    symbol: symbolByTripleAspect["grand trine"],
  },
  // 🔨 A square at 0° and 90°, both ends sesquiquadrate the focal 225°
  {
    aspectTag: "Triple Aspect",
    drawsFocalLast: true,
    edges: [
      [0, 1, "square"],
      [0, 2, "sesquiquadrate"],
      [1, 2, "sesquiquadrate"],
    ],
    focal: 2,
    name: "hammer",
    size: 3,
    symbol: symbolByTripleAspect.hammer,
  },
  // ⊤ An opposition at 0° and 180°, both ends square the focal 90°
  {
    aspectTag: "Triple Aspect",
    drawsFocalLast: true,
    edges: [
      [0, 1, "opposite"],
      [0, 2, "square"],
      [1, 2, "square"],
    ],
    focal: 2,
    name: "t-square",
    size: 3,
    symbol: symbolByTripleAspect["t-square"],
  },
  // ⚛ A sextile at 0° and 60°, both ends quincunx the focal 210°
  {
    aspectTag: "Triple Aspect",
    drawsFocalLast: true,
    edges: [
      [0, 1, "sextile"],
      [0, 2, "quincunx"],
      [1, 2, "quincunx"],
    ],
    focal: 2,
    name: "yod",
    size: 3,
    symbol: symbolByTripleAspect.yod,
  },
  // 🪃 A yod at 0°, 60° and 210°, its apex opposed at 30°
  {
    aspectTag: "Quadruple Aspect",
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
    symbol: symbolByQuadrupleAspect.boomerang,
  },
  // 🦋 Two squares bridged by a trine and a sextile: 0°, 90°, 210°, 300°
  {
    aspectTag: "Quadruple Aspect",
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
    symbol: symbolByQuadrupleAspect.butterfly,
  },
  // 🛏 Three sextiles in a row under an opposition: 0°, 60°, 120°, 180°
  {
    aspectTag: "Quadruple Aspect",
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
    symbol: symbolByQuadrupleAspect.cradle,
  },
  // ➕ Two oppositions square each other: 0°, 90°, 180°, 270°
  {
    aspectTag: "Quadruple Aspect",
    edges: [
      [0, 2, "opposite"],
      [0, 1, "square"],
      [1, 2, "square"],
      [1, 3, "opposite"],
      [2, 3, "square"],
      [0, 3, "square"],
    ],
    name: "grand cross",
    size: 4,
    symbol: symbolByQuadrupleAspect["grand cross"],
  },
  // ⏳ Two oppositions joined by semisquare aspects: 0°, 45°, 180°, 225°
  {
    aspectTag: "Quadruple Aspect",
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
    symbol: symbolByQuadrupleAspect.hourglass,
  },
  // 🪁 A grand trine at 0°, 120° and 240°, one point opposed at 180°
  {
    aspectTag: "Quadruple Aspect",
    drawsFocalLast: true,
    edges: [
      [0, 1, "trine"],
      [0, 2, "trine"],
      [1, 2, "trine"],
      [0, 3, "opposite"],
      [1, 3, "sextile"],
      [2, 3, "sextile"],
    ],
    focal: 3,
    name: "kite",
    size: 4,
    symbol: symbolByQuadrupleAspect.kite,
  },
  // 🚪 Two oppositions joined by sextiles and trines: 0°, 60°, 180°, 240°
  {
    aspectTag: "Quadruple Aspect",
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
    symbol: symbolByQuadrupleAspect["mystic rectangle"],
  },
  // ⭐ Five bodies 72° apart
  {
    aspectTag: "Quintuple Aspect",
    edges: [
      [0, 1, "quintile"],
      [1, 2, "quintile"],
      [2, 3, "quintile"],
      [3, 4, "quintile"],
      [0, 4, "quintile"],
    ],
    name: "pentagram",
    size: 5,
    symbol: symbolByQuintupleAspect.pentagram,
  },
  // 🔯 Two grand trines 60° apart
  {
    aspectTag: "Sextuple Aspect",
    edges: [
      [0, 1, "sextile"],
      [1, 2, "sextile"],
      [2, 3, "sextile"],
      [3, 4, "sextile"],
      [4, 5, "sextile"],
      [0, 5, "sextile"],
      [0, 2, "trine"],
      [2, 4, "trine"],
      [0, 4, "trine"],
      [1, 3, "trine"],
      [3, 5, "trine"],
      [1, 5, "trine"],
    ],
    name: "hexagram",
    size: 6,
    symbol: symbolBySextupleAspect.hexagram,
  },
];
