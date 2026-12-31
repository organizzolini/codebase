import { createElement } from "react";

import type {
  StepperStripParts,
  UseStepperStripResult,
} from "./use-stepper-strip.types";
import type { QueryStripModel } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the builder of a strip that steps a value back and on, with a menu to set it by.
 */
export function useStepperStrip(): UseStepperStripResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildStepperStrip };
}

// 🔏 Private Functions

/** Builds a standard `QueryStripModel` with previous, value-menu, and next segments. */
function buildStepperStrip(spec: Readonly<StepperStripParts>): QueryStripModel {
  return {
    facets: [
      {
        icon: createElement(spec.previousIcon, { "aria-hidden": "true" }),
        iconOnly: true,
        key: spec.title.toLowerCase(),
        label: spec.previousLabel,
        onPress: spec.onPrevious,
        segments: [
          {
            // A preset leaves the menu open, though it picks one.
            closeOnPick: false,
            disabled: spec.menu === undefined,
            key: "value",
            label: spec.valueLabel,
            menu: spec.menu,
            title: `${spec.title} ${spec.valueLabel}`,
          },
          {
            icon: createElement(spec.nextIcon, { "aria-hidden": "true" }),
            iconOnly: true,
            key: "next",
            label: spec.nextLabel,
            onPress: spec.onNext,
          },
        ],
      },
    ],
    icon: spec.icon,
    menu: spec.menu,
    title: spec.title,
  };
}
