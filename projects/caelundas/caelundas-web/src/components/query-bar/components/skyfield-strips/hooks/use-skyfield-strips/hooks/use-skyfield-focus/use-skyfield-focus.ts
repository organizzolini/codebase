import { Crosshair, EyeOff, X } from "lucide-react";
import { createElement, useEffect, useRef as useReference } from "react";

import { listTargetBodySlugs } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-framing.utilities";
import {
  formatSkyfieldTarget,
  nameSkyfieldTarget,
  parseSkyfieldTarget,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-target.utilities";
import { OPEN_OVERLAY_SELECTOR } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/use-skyfield-target.constants";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { TagLead } from "../../../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead";
import { LAYOUT_ICONS } from "../../../../../layout-strips/components/layout-strip/layout-strip.constants";

import {
  CLEAR_LABEL,
  SKYFIELD_TARGET_ICONS,
  TEXT_FIELD_SELECTOR,
} from "./use-skyfield-focus.constants";

import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  UseSkyfieldFocusParameters,
  UseSkyfieldFocusResult,
} from "./use-skyfield-focus.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Builds the Focus strip, which shows, chooses and clears the link's target; Escape clears it too.
 */
export function useSkyfieldFocus(
  parameters: Readonly<UseSkyfieldFocusParameters>,
): UseSkyfieldFocusResult {
  const { almanac, clear, focus, items, target } = parameters;

  // 🪝 Hooks
  const overlayReference = useReference(false);

  // 🏗 Setup
  const focused = target !== undefined;
  const name = target ? nameSkyfieldTarget(target) : "Skyfield";
  // Nothing is hidden until an almanac has loaded.
  const hidden =
    almanac !== EMPTY_SKYFIELD_ALMANAC &&
    listTargetBodySlugs(target).some((slug) => !almanac.bodies.includes(slug));
  const symbol = (): ReactNode => {
    if (hidden) {
      return createElement(EyeOff, { "aria-hidden": "true" });
    }

    if (target === undefined) {
      return createElement(LAYOUT_ICONS.skyfield, { "aria-hidden": "true" });
    }

    return target.kind === "body" || target.kind === "sign"
      ? createElement(TagLead, { label: name })
      : createElement(SKYFIELD_TARGET_ICONS[target.kind], {
          "aria-hidden": "true",
        });
  };

  // 💪 Handlers
  const pressClear = (): void => {
    leaveClearButton();
    clear();
  };
  const menu: QueryMenuModel = {
    cascade: false,
    items,
    multiple: false,
    onValueChange: (next) => {
      const picked = parseSkyfieldTarget(next.at(-1));

      if (picked !== undefined) {
        focus(picked);
      }
    },
    placeholder: "Search focus targets...",
    value: target ? [formatSkyfieldTarget(target)] : [],
  };

  // ♻️ Lifecycle
  useEffect(() => {
    // Noted on the way down: a menu may have closed by the way back up.
    const noteOverlay = (): void => {
      overlayReference.current =
        document.querySelector(OPEN_OVERLAY_SELECTOR) !== null;
    };
    const clearOnEscape = (event: KeyboardEvent): void => {
      const typing =
        event.target instanceof Element &&
        event.target.closest(TEXT_FIELD_SELECTOR) !== null;

      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !overlayReference.current &&
        !typing
      ) {
        leaveClearButton();
        clear();
      }
    };

    if (focused) {
      globalThis.addEventListener("keydown", noteOverlay, true);
      globalThis.addEventListener("keydown", clearOnEscape);
    }

    return () => {
      globalThis.removeEventListener("keydown", noteOverlay, true);
      globalThis.removeEventListener("keydown", clearOnEscape);
    };
  }, [clear, focused]);

  // 🎁 Result
  return {
    focus: {
      closeOnPick: true,
      facets: [
        {
          icon: symbol(),
          key: "target",
          label: name,
          menu,
          segments: focused
            ? [
                {
                  icon: createElement(X, { "aria-hidden": "true" }),
                  iconOnly: true,
                  key: "clear",
                  label: CLEAR_LABEL,
                  onPress: pressClear,
                },
              ]
            : [],
          title: hidden ? `${name}, hidden by the filter` : name,
        },
      ],
      hint: undefined,
      icon: Crosshair,
      menu,
      names: [name],
      title: "Focus",
    },
  };
}

// 🔏 Private Functions

/** Moves the keyboard off the clear button, which goes with the focus. */
function leaveClearButton(): void {
  const pressed = document.activeElement;

  // The strip's first button takes its place.
  if (pressed?.getAttribute("aria-label") === CLEAR_LABEL) {
    pressed
      .closest('[data-slot="query-facet"]')
      ?.querySelector("button")
      ?.focus();
  }
}
