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

/** Menus and dialogs that are open, which take Escape first. */
export const OPEN_OVERLAY_SELECTOR =
  ':is([role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]):not([data-closed])';

/** Elements that take Escape for their own text. */
export const TEXT_FIELD_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** Names the strip's clear button. */
export const CLEAR_LABEL = "Clear focus";
