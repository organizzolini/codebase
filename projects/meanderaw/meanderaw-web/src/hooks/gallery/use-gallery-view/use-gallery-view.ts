import { useMemo } from "react";

import {
  CUSTOM_NAME,
  VIEW_PRESETS,
  VIEW_STATE_KEYS,
} from "../../../components/gallery/gallery-view/gallery-view.constants";

import type { ViewPreset } from "../../../components/gallery/gallery-view/gallery-view.types";
import type { GalleryCharacteristic } from "../../../components/gallery/meander-gallery/meanders-api.types";
import type { ViewState } from "../../use-gallery-search/use-gallery-search.types";
import type { UseGalleryViewResult } from "./use-gallery-view.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the view nodes and presets, and words the current view.
 */
export function useGalleryView(): UseGalleryViewResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether every part of the state is as the preset has it.
     */
    const isPresetActive = (
      preset: ViewPreset,
      current: ViewState,
    ): boolean => {
      return VIEW_STATE_KEYS.every(
        (key) =>
          JSON.stringify(preset.state[key]) === JSON.stringify(current[key]),
      );
    };
    /**
     * What the View button says: the name of the preset in force, else Custom.
     */
    const describeView = (
      presets: readonly ViewPreset[],
      current: ViewState,
    ): string => {
      return (
        presets.find((preset) => isPresetActive(preset, current))?.name ??
        CUSTOM_NAME
      );
    };
    /**
     * Lists the presets the catalog can answer: those whose characteristics it holds.
     */
    const createViewPresets = (
      characteristics: readonly GalleryCharacteristic[],
    ): ViewPreset[] => {
      const keys = new Set(characteristics.map(({ key }) => key));

      return VIEW_PRESETS.filter((preset) =>
        preset.requires.every((key) => keys.has(key)),
      );
    };
    /**
     * Builds the cascader's list of views: each preset a leaf with its description.
     */
    const createViewNodes = (
      presets: readonly ViewPreset[],
    ): CascaderNode[] => {
      return presets.map((preset): CascaderNode => ({
        description: preset.description,
        keywords: [preset.description],
        label: preset.name,
        value: preset.id,
      }));
    };

    return { createViewNodes, createViewPresets, describeView, isPresetActive };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
