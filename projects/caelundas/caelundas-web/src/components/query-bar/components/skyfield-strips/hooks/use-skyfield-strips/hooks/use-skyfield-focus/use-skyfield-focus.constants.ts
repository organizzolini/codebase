import {
  Eclipse,
  Galaxy,
  Leaf,
  Orbit,
  Sparkles,
  Sun,
  Triangle,
  Waypoints,
} from "lucide-react";

import type { SkyfieldTarget } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldHiddenReason } from "./use-skyfield-focus.types";
import type { LucideIcon } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

/** Target kind icons; bodies and signs draw their symbol. */
export const SKYFIELD_TARGET_ICONS: Readonly<
  Record<Exclude<SkyfieldTarget["kind"], "body" | "sign">, LucideIcon>
> = {
  apsis: Orbit,
  aspect: Triangle,
  constellation: Waypoints,
  division: Sun,
  eclipse: Eclipse,
  season: Leaf,
  sky: Galaxy,
  star: Sparkles,
};

/** Elements that take Escape for their own text. */
export const TEXT_FIELD_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** Says why a hidden row of a kind cannot be picked. */
export const HIDDEN_DESCRIPTIONS: Readonly<
  Partial<
    Record<
      SkyfieldTarget["kind"],
      Partial<Record<SkyfieldHiddenReason, string>>
    >
  >
> = {
  body: {
    filter: "Hidden by Filter — enable in Filter to focus.",
    sky: "Not drawn in this sky.",
  },
  constellation: { sky: "Not drawn — check Constellations in Display." },
  star: { sky: "Not drawn — check Stars in Display." },
};

/** Ends a hidden focus's title in the strip. */
export const HIDDEN_TITLES: Readonly<Record<SkyfieldHiddenReason, string>> = {
  filter: "hidden by the filter",
  sky: "not drawn",
};

/** Names the strip's clear button. */
export const CLEAR_LABEL = "Clear focus";
