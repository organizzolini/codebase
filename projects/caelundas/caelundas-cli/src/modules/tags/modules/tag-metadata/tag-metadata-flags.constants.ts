// 🔏 Private Constants

import type { TagMenuFlag } from "./tag-metadata.types";

// A tag an event carries is filtered and grouped by, as a leaf too, but not sorted by: Sort does not offer it.
// A structural tag no event carries, a parent such as Zodiac or Major, is only grouped
// and sorted by, and Filter leaves it out, unless a preset or view filters by it.

/** Tags no event carries, only parents of ones that do; roots included. */
const STRUCTURAL_TAGS: readonly string[] = [
  "Aspect",
  "Aspect / Compound",
  "Aspect / Compound / Focal Body",
  "Aspect / Compound / Quadruple",
  "Aspect / Compound / Quintuple",
  "Aspect / Compound / Sextuple",
  "Aspect / Compound / Stellium",
  "Aspect / Compound / Triple",
  "Aspect / Harmonic",
  "Aspect / Nature",
  "Aspect / Phase",
  "Aspect / Simple",
  "Aspect / Simple / Major",
  "Aspect / Simple / Minor",
  "Aspect / Simple / Specialty",
  "Body",
  "Body / Asteroid",
  "Body / Luminary",
  "Body / Planet",
  "Body / Planet / Polarity",
  "Body / Planet / Polarity / Benefic",
  "Body / Planet / Inner",
  "Body / Planet / Inner / Personal",
  "Body / Planet / Inner / Social",
  "Body / Planet / Polarity / Malefic",
  "Body / Planet / Outer",
  "Body / Point",
  "Daily",
  "Daily / Lunar",
  "Daily / Solar",
  "Daily / Twilight",
  "Eclipse",
  "Eclipse / Frame",
  "Eclipse / Lunar",
  "Eclipse / Phase",
  "Eclipse / Solar",
  "Sign / Transit",
  "Sign / Transit / Decan",
  "Sign / Transit / Half",
  "Lunar",
  "Lunar / Apsides",
  "Lunar / Phase",
  "Planetary",
  "Planetary / Direction",
  "Planetary / Direction / Station",
  "Planetary / Synodic",
  "Planetary / Synodic / Martian",
  "Planetary / Synodic / Mercurian",
  "Planetary / Synodic / Venusian",
  "Planetary / Synodic Stage",
  "Planetary / Synodic Stage / Mars",
  "Planetary / Synodic Stage / Mercury",
  "Planetary / Synodic Stage / Venus",
  "Sign",
  "Sign / Dignity",
  "Sign / Element",
  "Sign / Modality",
  "Sign / Polarity",
  "Sign / Zodiac",
  "Temporality",
  "Temporality / Progressive",
  "Yearly",
  "Yearly / Eighths",
  "Yearly / Helios",
  "Yearly / Hexadecan",
  "Yearly / Interval",
  "Yearly / Quarters",
  "Yearly / Quarters / Equinox",
  "Yearly / Quarters / Solstice",
  "Yearly / Season",
];

/** Structural tags a preset or view filters by, so Filter keeps them. */
const FILTERED_STRUCTURAL_TAGS: ReadonlySet<string> = new Set([
  "Aspect / Compound",
  "Aspect / Simple",
  "Aspect / Simple / Major",
  "Daily / Lunar",
  "Daily / Solar",
  "Daily / Twilight",
  "Eclipse / Lunar",
  "Eclipse / Solar",
  "Lunar / Apsides",
  "Lunar / Phase",
  "Planetary / Direction",
  "Planetary / Direction / Station",
  "Planetary / Synodic",
  "Planetary / Synodic Stage",
  "Sign / Transit",
  "Temporality / Progressive",
  "Yearly / Eighths",
  "Yearly / Helios",
  "Yearly / Hexadecan",
  "Yearly / Interval",
  "Yearly / Quarters",
]);

/** Dignity's values belong to a planet and a sign together, so only group and sort offer them. */
const DIGNITY_VALUES: readonly string[] = [
  "Sign / Dignity / Detriment",
  "Sign / Dignity / Domicile",
  "Sign / Dignity / Exaltation",
  "Sign / Dignity / Fall",
  "Sign / Dignity / Peregrine",
];

// 🌎 Public Constants

/** Tags that Group and Sort offer and Filter does not. */
export const GROUPED_ONLY_TAGS: ReadonlySet<string> = new Set([
  ...STRUCTURAL_TAGS.filter((path) => !FILTERED_STRUCTURAL_TAGS.has(path)),
  ...DIGNITY_VALUES,
]);

/** Tags that Sort offers too, which are all but the applied ones; Group offers every tag. */
export const GROUPABLE_TAGS: ReadonlySet<string> = new Set([
  ...STRUCTURAL_TAGS,
  ...DIGNITY_VALUES,
]);

/** Paths the Filter and Select menus, Sort and the default grouping leave out; others keep all. */
export const TAG_MENU_EXCLUSIONS: Readonly<
  Record<Exclude<TagMenuFlag, "isGroupable">, readonly string[]>
> = {
  isDefaultGroup: ["Body", "Temporality"],
  isFilterable: [...GROUPED_ONLY_TAGS],
  isSelectable: [
    "Body / Planet / Polarity / Benefic",
    "Body / Planet / Polarity / Malefic",
  ],
  isSortable: [
    "Body / Planet / Polarity / Benefic",
    "Body / Planet / Polarity / Malefic",
  ],
};
