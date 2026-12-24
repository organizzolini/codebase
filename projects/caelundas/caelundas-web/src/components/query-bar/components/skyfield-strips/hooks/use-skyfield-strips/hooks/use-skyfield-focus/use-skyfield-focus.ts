import { Crosshair, EyeOff, X } from "lucide-react";
import { createElement, useEffect, useRef as useReference } from "react";

import {
  formatSkyfieldTarget,
  nameSkyfieldTarget,
  parseSkyfieldTarget,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-target.utilities";
import { OPEN_OVERLAY_SELECTOR } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/use-skyfield-target.constants";
import { TagLead } from "../../../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead";
import { LAYOUT_ICONS } from "../../../../../layout-strips/components/layout-strip/layout-strip.constants";

import { findSkyfieldHiddenReason } from "./skyfield-focus-menu.utilities";
import {
  CLEAR_LABEL,
  HIDDEN_TITLES,
  SKYFIELD_TARGET_ICONS,
  TEXT_FIELD_SELECTOR,
} from "./use-skyfield-focus.constants";

import type { SkyfieldTarget } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldNamedStar } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type {
  UseSkyfieldFocusParameters,
  UseSkyfieldFocusResult,
} from "./use-skyfield-focus.types";
import type { QueryMenuModel } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Builds the Focus strip, which shows, chooses and clears the link's target; Escape clears it too.
 */
export function useSkyfieldFocus(
  parameters: Readonly<UseSkyfieldFocusParameters>,
): UseSkyfieldFocusResult {
  const { almanac, clear, details, focus, items, target } = parameters;

  // 🪝 Hooks
  const overlayReference = useReference(false);

  // 🏗 Setup
  const focused = target !== undefined;
  const name = nameFocus(target, details.namedStars);
  const hidden = findSkyfieldHiddenReason(target, { almanac, details });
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
  const menu: QueryMenuModel = {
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
                  onPress: clear,
                },
              ]
            : [],
          title: hidden ? `${name}, ${HIDDEN_TITLES[hidden]}` : name,
        },
      ],
      icon: Crosshair,
      menu,
      title: "Focus",
    },
  };
}

// 🔏 Private Functions

/** What the strip shows as focused, a star by the name the API gave it. */
function nameFocus(
  target: SkyfieldTarget | undefined,
  namedStars: readonly SkyfieldNamedStar[],
): string {
  if (target === undefined) {
    return "Skyfield";
  }

  const star =
    target.kind === "star"
      ? namedStars.find(
          ({ hipparcosNumber }) => hipparcosNumber === target.hipparcosNumber,
        )
      : undefined;

  return nameSkyfieldTarget(target, star?.name);
}
