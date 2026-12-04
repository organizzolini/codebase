import { useMemo } from "react";

import { CONSTELLATION_CHOICES } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.constants";
import { isMetricView } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";
import { useSkyValue } from "../use-sky-value/use-sky-value";

import type { DisplayChoices } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.types";
import type { UseDisplayValueResult } from "./use-display-value.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * What the Display menu ticks for the choices the link makes, which rows can be picked, and which choice a click toggled.
 */
export function useDisplayValue(): UseDisplayValueResult {
  // 🪝 Hooks
  const { toSkyValue } = useSkyValue();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const describeConstellations = (words: readonly string[]): string =>
      CONSTELLATION_CHOICES.find(
        (choice) => choice.words.join(",") === words.join(","),
      )?.value ?? "custom";
    const findToggledLeaf = (
      previous: readonly string[],
      next: readonly string[],
    ): string | undefined =>
      [
        ...previous.filter((leaf) => !next.includes(leaf)),
        ...next.filter((leaf) => !previous.includes(leaf)),
      ][0];
    const isDisplayChoice = (node: Readonly<CascaderNode>): boolean =>
      !node.value.startsWith("branch:");
    const toDisplayValue = (choices: DisplayChoices): string[] => [
      `symbols:${choices.symbols}`,
      ...(choices.colors ? ["colors"] : []),
      ...(choices.compare && isMetricView(choices.view) ? ["compare"] : []),
      `constellations:${describeConstellations(choices.sky.constellations)}`,
      ...toSkyValue(choices.sky, choices.listing),
    ];

    return {
      describeConstellations,
      findToggledLeaf,
      isDisplayChoice,
      toDisplayValue,
    };
  }, [toSkyValue]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
