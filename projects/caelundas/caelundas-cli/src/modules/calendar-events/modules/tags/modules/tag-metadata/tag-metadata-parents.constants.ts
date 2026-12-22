// 🔐 Private Constants

import _ from "lodash";

import { signs } from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  majorAspects,
  minorAspects,
  specialtyAspects,
} from "../../../../../perfective/modules/aspects/aspects.constants";
import {
  KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT,
  NATURE_AND_HARMONIC_BY_ASPECT,
  NATURE_AND_HARMONIC_BY_PATTERN,
} from "../../../tag-paths/tag-dimensions.constants";
import { COMPOUND_CLASSES } from "../../../tag-paths/tag-map.constants";
import {
  natureAndHarmonicPaths,
  signPaths,
} from "../../../tag-paths/tag-map.functions";
import { TAG_ROOT } from "../../tags.constants";

import type { TagPath } from "../../tags.types";

/** The simple aspect classes and the aspects each holds. */
const SIMPLE_CLASSES = [
  ["Major", majorAspects],
  ["Minor", minorAspects],
  ["Specialty", specialtyAspects],
] as const;

/** A compound pattern's node and its nature and harmonic, for each pattern the nature table lists. */
const PATTERN_ENTRIES = COMPOUND_CLASSES.flatMap(
  ([className, names]): [string, readonly TagPath[]][] => {
    const label = className.replace(/ Aspect$/u, "");
    const classPath: TagPath = [TAG_ROOT.aspect, "Compound", label];
    const nodes = [
      classPath,
      ...names.map((name): TagPath => [...classPath, _.startCase(name)]),
    ];

    return nodes.flatMap((node) => {
      const entry = NATURE_AND_HARMONIC_BY_PATTERN[node.at(-1) ?? ""];

      return entry === undefined
        ? []
        : [[node.join(" / "), natureAndHarmonicPaths(entry)]];
    });
  },
);

// 🔑 Public Constants

/**
 * Other parents of a tag that is no body, by its path, each as a path; events carry the child, so a group counts through it.
 */
export const TAG_EXTRA_PARENTS: Readonly<
  Record<string, readonly (readonly [string, ...string[]])[]>
> = Object.fromEntries([
  ...signs.map((sign): [string, readonly TagPath[]] => {
    const [node, ...groups] = signPaths(sign);

    return [(node ?? []).join(" / "), groups];
  }),
  ...SIMPLE_CLASSES.flatMap(([className, names]) =>
    names.map((aspect): [string, readonly TagPath[]] => [
      [TAG_ROOT.aspect, "Simple", className, _.startCase(aspect)].join(" / "),
      natureAndHarmonicPaths(NATURE_AND_HARMONIC_BY_ASPECT[aspect]),
    ]),
  ),
  ...PATTERN_ENTRIES,
  ...Object.entries(KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT).map(
    ([name, [kind, season]]): [string, readonly TagPath[]] => [
      [TAG_ROOT.yearly, ...kind, name].join(" / "),
      [[TAG_ROOT.yearly, "Season", season]],
    ],
  ),
]);
