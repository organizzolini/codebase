import { declinationAspects } from "../../../../../perfective/modules/aspects/aspects.constants";
import { MINIMUM_STELLIUM_BODIES } from "../../../../../perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.constants";
import {
  symbolByQuadrupleAspect,
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
  symbolByStellium,
  symbolByTripleAspect,
} from "../../../../../perfective/modules/aspects/symbol-aspects.constants";
import { family, field, noted, rows } from "../../tags.utilities";

import {
  ASPECT_NOTES,
  HARMONIC_NOTES,
  PATTERN_NOTES,
} from "./tag-metadata-notes.constants";

import type { TagFieldDefinition } from "../../tags.types";

// 🔐 Private Constants

const ASPECT_RANKS = [
  [
    "Major",
    "star",
    "The five classical aspects.",
    ["conjunct", "sextile", "square", "trine", "opposite"],
  ],
  [
    "Minor",
    "sparkle",
    "Aspects of the second rank.",
    ["semisextile", "semisquare", "sesquiquadrate", "quincunx"],
  ],
  [
    "Specialty",
    "gem",
    "Rare aspects of higher harmonics.",
    [
      "undecile",
      "decile",
      "novile",
      "septile",
      "quintile",
      "tredecile",
      "biquintile",
    ],
  ],
] as const;

const DECLINATION: readonly [string, string, string] = [
  "Declination",
  "move-vertical",
  "Aspects of declination, north and south of the equator.",
];

const DECLINATION_NOTES: Readonly<Record<string, string>> = {
  Contraparallel: "Declinations equal and opposite: acts like an opposition.",
  Parallel: "Equal declinations: acts like a conjunction.",
};

const COMPOUND_PATTERNS = [
  ["Triple", "triangle", symbolByTripleAspect],
  ["Quadruple", "square", symbolByQuadrupleAspect],
  ["Quintuple", "pentagon", symbolByQuintupleAspect],
  ["Sextuple", "hexagon", symbolBySextupleAspect],
] as const;

const SIZE_ICONS: Readonly<Record<number, string>> = {
  3: "triangle",
  4: "square",
  5: "pentagon",
  6: "hexagon",
};

const COMPOUND_SIZES = Array.from(
  { length: Object.keys(symbolByStellium).length },
  (_value, index) => index + MINIMUM_STELLIUM_BODIES,
);

// 🔑 Public Constants

/** The fields under the Aspect heading; the service names the focal bodies. */
export const ASPECT_FIELDS: readonly TagFieldDefinition[] = [
  field(
    "Aspect",
    ["Simple Aspect", "triangle", "Aspects between two bodies."],
    [
      ...ASPECT_RANKS.flatMap(([rank, icon, , names]) =>
        family(icon, noted(names, ASPECT_NOTES), rank),
      ),
      ...family(
        DECLINATION[1],
        noted(declinationAspects, DECLINATION_NOTES),
        DECLINATION[0],
      ),
    ],
  ),
  field(
    "Aspect",
    [
      "Aspect Rank",
      "medal",
      "How much weight tradition gives a simple aspect.",
    ],
    rows([
      ...ASPECT_RANKS.map(([rank, icon, note]) => [rank, icon, note] as const),
      DECLINATION,
    ]),
  ),
  field(
    "Aspect",
    [
      "Compound Aspect",
      "hexagon",
      "Patterns of three or more bodies linked by aspects.",
    ],
    [
      ...COMPOUND_PATTERNS.flatMap(([size, icon, patterns]) =>
        family(icon, noted(Object.keys(patterns), PATTERN_NOTES), size),
      ),
      ...family(
        "sparkles",
        [["Stellium", "Bodies bunched together, counted by how many."]],
        "Stellium",
      ),
    ],
  ),
  field(
    "Aspect",
    ["Compound Size", "hash", "How many bodies a compound pattern links."],
    rows(
      COMPOUND_SIZES.map(
        (size) =>
          [
            `${String(size)} Bodies`,
            SIZE_ICONS[size] ?? "sparkles",
            `Patterns of ${String(size)} bodies.`,
          ] as const,
      ),
    ),
  ),
  field(
    "Aspect",
    ["Focal Body", "crosshair", "The body a compound pattern points at."],
    [],
  ),
  field(
    "Aspect",
    ["Aspect Nature", "scale", "Whether an aspect is hard, soft or neutral."],
    rows([
      ["Hard", "zap", "Tense aspects, such as squares."],
      ["Soft", "waves", "Easy aspects, such as trines."],
      ["Neutral", "circle", "Aspects that are neither."],
    ]),
  ),
  field(
    "Aspect",
    [
      "Harmonic",
      "audio-waveform",
      "The harmonic of an aspect: 1 for a conjunction, 2 an opposition, 3 a trine, 4 a square, and so on.",
    ],
    family(
      "audio-waveform",

      HARMONIC_NOTES.map(([ordinal, note], index) => [
        `Harmonic ${String(index + 1)}`,
        `The aspects of the ${ordinal} harmonic: ${note}.`,
      ]),
    ),
  ),
  field(
    "Aspect",
    [
      "Aspect Stage",
      "hourglass",
      "Whether an aspect is forming, exact or dissolving.",
    ],
    rows([
      ["Forming", "arrow-down-left", "The moment the aspect enters orb."],
      ["Exact", "circle-dot", "The moment the aspect is exact."],
      ["Dissolving", "arrow-up-right", "The moment the aspect leaves orb."],
    ]),
  ),
];
