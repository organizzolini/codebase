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
  Partial<Record<SkyfieldTarget["kind"], string>>
> = {
  body: "Hidden by Filter — enable in Filter to focus.",
  constellation: "Not drawn — check Constellations in Display.",
  star: "Not drawn — check Stars in Display.",
};

/** Kinds hidden by the drawn sky, not the filter. */
export const NOT_DRAWN_KINDS: ReadonlySet<SkyfieldTarget["kind"] | undefined> =
  new Set(["constellation", "star"]);

/** Names the strip's clear button. */
export const CLEAR_LABEL = "Clear focus";
