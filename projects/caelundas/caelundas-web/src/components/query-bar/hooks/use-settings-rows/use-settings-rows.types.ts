import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type {
  SkyColorControl,
  SkySliderControl,
} from "./hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🏷️ Types

/** Rows of the Settings menu. */
export interface SettingsRows {
  /**
   * The rows added after the catalog's.
   */
  items: readonly QueryMenuNode[];
  /**
   * Writes the rows a menu change toggled to the link.
   */
  onPick: (slugs: readonly string[]) => void;
  /**
   * The rows ticked.
   */
  picked: readonly string[];
}

/**
 * One option of a branch, by the control that sets it.
 */
export type SkyOption =
  | { control: SkyColorControl; kind: "color" }
  | { control: SkySliderControl; kind: "slider" }
  | { kind: "checkbox"; label: string; value: string };

/** The layout shown. */
export interface UseSettingsRowsParameters {
  layout: LayoutName;
}

/** The site's own rows, and the notifications dialog's state. */
export interface UseSettingsRowsResult extends SettingsRows {
  isOpen: boolean;
  onClose: () => void;
}
