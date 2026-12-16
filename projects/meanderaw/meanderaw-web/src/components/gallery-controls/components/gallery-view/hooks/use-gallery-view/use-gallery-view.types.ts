import type { ViewState } from "../../../../../../hooks/use-gallery-search/use-gallery-search.types";
import type { GalleryCharacteristic } from "../../../../../../hooks/use-meanders/use-meanders.types";
import type { ViewPreset } from "../../gallery-view.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Builds the view nodes and presets, and words the current view.
 */
export interface UseGalleryViewResult {
  /**
   * Builds the cascader's list of views: each preset a leaf.
   */
  createViewNodes: (presets: readonly ViewPreset[]) => CascaderNode[];
  /**
   * Lists the presets the catalog can answer: those whose characteristics it holds.
   */
  createViewPresets: (
    characteristics: readonly GalleryCharacteristic[],
  ) => ViewPreset[];
  /**
   * What the View button says: the name of the preset in force.
   */
  describeView: (presets: readonly ViewPreset[], current: ViewState) => string;
  /**
   * Whether every part of the state is as the preset has it.
   */
  isPresetActive: (preset: ViewPreset, current: ViewState) => boolean;
  // TODO: Declare what the hook returns.
}
