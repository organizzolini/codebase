import { z } from "zod";

import { SKYFIELD_ASPECT_STYLES } from "../../components/layout-skyfield/layout-skyfield.constants";
import { normalizeSlug } from "../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  CONSTELLATIONS,
  SKYFIELD_BODIES,
  ZODIAC_SIGNS,
} from "../use-skyfield/skyfield.constants";

import type { SkyfieldProjectionName } from "../use-skyfield/skyfield.types";
import type { SkyfieldTarget } from "./use-skyfield-target.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Wheel of the Year divisions, as the API draws them.
 */
export const SKYFIELD_DIVISIONS: readonly {
  longitudeDegrees: number;
  name: string;
  seasonName?: string;
  slug: string;
}[] = [
  {
    longitudeDegrees: 0,
    name: "Vernal Equinox",
    seasonName: "Spring",
    slug: "spring",
  },
  { longitudeDegrees: 45, name: "Beltane", slug: "beltane" },
  {
    longitudeDegrees: 90,
    name: "Summer Solstice",
    seasonName: "Summer",
    slug: "summer",
  },
  { longitudeDegrees: 135, name: "Lammas", slug: "lammas" },
  {
    longitudeDegrees: 180,
    name: "Autumnal Equinox",
    seasonName: "Autumn",
    slug: "autumn",
  },
  { longitudeDegrees: 225, name: "Samhain", slug: "samhain" },
  {
    longitudeDegrees: 270,
    name: "Winter Solstice",
    seasonName: "Winter",
    slug: "winter",
  },
  { longitudeDegrees: 315, name: "Imbolc", slug: "imbolc" },
];

/** Menus and dialogs that are open, which take Escape and clicks first. */
export const OPEN_OVERLAY_SELECTOR =
  ':is([role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]):not([data-closed], [data-modal="false"] *)';

/** Vertical fields of view by kind; other kinds are fitted. */
export const SKYFIELD_TARGET_FIELDS_OF_VIEW: Readonly<
  Partial<Record<SkyfieldTarget["kind"], number>>
> = { apsis: 50, body: 50, division: 50, sign: 65, sky: 225, star: 35 };

/** What "Whole sky" fits; `none` keeps the fixed field of view. */
export const SKYFIELD_WHOLE_SKY_FITS: Readonly<
  Record<SkyfieldProjectionName, "edge" | "none" | "width">
> = {
  azimuthalEquidistant: "edge",
  equirectangular: "edge",
  gnomonic: "none",
  hammer: "edge",
  lambertEqualArea: "edge",
  // Its poles stretch so far that the whole of it is a strip.
  mercator: "width",
  mollweide: "edge",
  orthographic: "edge",
  stereographic: "none",
};

/** The narrowest a fitted view gets. */
export const SKYFIELD_FITTED_MINIMUM_FIELD_OF_VIEW = 20;

/** Earth's perihelion and aphelion, with their ecliptic longitudes. */
export const SKYFIELD_APSIDES = {
  aphelion: { longitudeDegrees: 283, name: "Aphelion" },
  perihelion: { longitudeDegrees: 103, name: "Perihelion" },
};

/**
 * Fixed targets' names by kind and slug; nothing else parses.
 */
export const SKYFIELD_TARGET_NAMES = {
  apsis: {
    aphelion: SKYFIELD_APSIDES.aphelion.name,
    perihelion: SKYFIELD_APSIDES.perihelion.name,
  },
  // Compound patterns only: a simple aspect is named by its style and bodies.
  aspect: {
    "3_body": "3-Body Stellium",
    "4_body": "4-Body Stellium",
    "5_body": "5-Body Stellium",
    "6_body": "6-Body Stellium",
    "7_body": "7-Body Stellium",
    "8_body": "8-Body Stellium",
    "9_body": "9-Body Stellium",
    "10_body": "10-Body Stellium",
    "11_body": "11-Body Stellium",
    "12_body": "12-Body Stellium",
    boomerang: "Boomerang",
    butterfly: "Butterfly",
    cradle: "Cradle",
    grand_cross: "Grand Cross",
    grand_trine: "Grand Trine",
    hammer: "Hammer",
    hexagram: "Hexagram",
    hourglass: "Hourglass",
    kite: "Kite",
    mystic_rectangle: "Mystic Rectangle",
    pentagram: "Pentagram",
    quadruple: "Quadruple",
    quintuple: "Quintuple",
    sextuple: "Sextuple",
    stellium: "Stellium",
    t_square: "T-Square",
    triple: "Triple",
    yod: "Yod",
  },
  body: Object.fromEntries(
    SKYFIELD_BODIES.map((body) => [body.slug, body.name]),
  ),
  constellation: Object.fromEntries(
    CONSTELLATIONS.map(({ name }) => [normalizeSlug(name), name]),
  ),
  division: Object.fromEntries(
    SKYFIELD_DIVISIONS.map((division) => [division.slug, division.name]),
  ),
  eclipse: { lunar: "Lunar Eclipse", solar: "Solar Eclipse" },
  season: Object.fromEntries(
    SKYFIELD_DIVISIONS.flatMap(({ seasonName, slug }) =>
      seasonName === undefined ? [] : [[slug, seasonName]],
    ),
  ),
  sign: Object.fromEntries(ZODIAC_SIGNS.map((sign) => [sign.slug, sign.name])),
  sky: { whole: "Whole sky" },
};

const bodySlugSchema = z.enum(Object.keys(SKYFIELD_TARGET_NAMES.body));

/**
 * A `skyfield.focus` value split into its parts.
 */
export const skyfieldTargetSchema = z.union([
  z.object({
    kind: z.literal("apsis"),
    slug: z.enum(["aphelion", "perihelion"]),
  }),
  z.object({ kind: z.literal("eclipse"), slug: z.enum(["lunar", "solar"]) }),
  z.object({ kind: z.literal("sky"), slug: z.literal("whole") }),
  z.object({ kind: z.literal("body"), slug: bodySlugSchema }),
  z.object({
    kind: z.literal("constellation"),
    slug: z.enum(Object.keys(SKYFIELD_TARGET_NAMES.constellation)),
  }),
  z.object({
    kind: z.literal("division"),
    slug: z.enum(Object.keys(SKYFIELD_TARGET_NAMES.division)),
  }),
  z.object({
    kind: z.literal("season"),
    slug: z.enum(Object.keys(SKYFIELD_TARGET_NAMES.season)),
  }),
  z.object({
    kind: z.literal("sign"),
    slug: z.enum(Object.keys(SKYFIELD_TARGET_NAMES.sign)),
  }),
  z.object({
    hipparcosNumber: z
      .string()
      .regex(/^[1-9]\d*$/u)
      .transform(Number),
    kind: z.literal("star"),
  }),
  z.object({
    bodySlugs: z.array(bodySlugSchema).length(2),
    kind: z.literal("aspect"),
    slug: z.enum(Object.keys(SKYFIELD_ASPECT_STYLES)),
  }),
  z.object({
    bodySlugs: z.array(bodySlugSchema).min(3),
    kind: z.literal("aspect"),
    slug: z.enum(Object.keys(SKYFIELD_TARGET_NAMES.aspect)),
  }),
]);
