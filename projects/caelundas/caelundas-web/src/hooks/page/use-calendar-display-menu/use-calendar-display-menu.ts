import { Galaxy, GitCompareArrows, Palette, Sparkles } from "lucide-react";
import { createElement } from "react";

import {
  CONSTELLATION_CHOICES,
  DISPLAY_DESCRIPTIONS,
  SYMBOL_CHOICES,
  SYMBOLS_BRANCH,
} from "../../../components/page/calendar-display-menu/calendar-display-menu.constants";
import { isMetricLayout } from "../../layout/use-layout-parameters/layout-names.utilities";
import { useSkyfieldControls } from "../../skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls";

import { useCalendarDisplaySky } from "./hooks/use-calendar-display-sky/use-calendar-display-sky";

import type { DisplayChoices } from "../../../components/page/calendar-display-menu/calendar-display-menu.types";
import type { UseCalendarDisplayResult } from "../../calendar/use-calendar-display/use-calendar-display.types";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";
import type { SkySearchChange } from "../../skyfield/use-skyfield/hooks/use-skyfield-controls/skyfield-controls.types";
import type { UseSkyfieldControlsResult } from "../../skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.types";
import type { ConstellationListing } from "../../skyfield/use-skyfield/skyfield.types";
import type { UseCalendarDisplaySkyResult } from "./hooks/use-calendar-display-sky/use-calendar-display-sky.types";
import type { UseCalendarDisplayMenuResult } from "./use-calendar-display-menu.types";
import type { CascaderNode } from "@codebase/presentation";
import type { LucideIcon } from "lucide-react";

// 🧩 Hook

/**
 * Gives what the Display menu offers, ticks and writes: its rows, its value, and a click's effect on the link.
 */
export function useCalendarDisplayMenu(): UseCalendarDisplayMenuResult {
  // 🪝 Hooks
  const { applySkyLeaf, createSkyItems, toSkyValue } = useCalendarDisplaySky();
  const controls = useSkyfieldControls();

  // 🏗 Setup

  // 💪 Handlers
  const applyDisplayLeaf = (
    leaf: string,
    context: Parameters<typeof writeDisplayLeaf>[2],
  ): void => {
    writeDisplayLeaf({ applySkyLeaf, controls }, leaf, context);
  };

  /**
   * The nested choices: each part of how the calendar looks, with its own icon.
   */
  function createDisplayItems(
    choices: Readonly<{
      layout?: LayoutName;
      listing: readonly ConstellationListing[];
    }>,
  ): CascaderNode[] {
    return describeItems([
      {
        children: (["glyphs", "emojis"] as const).map((symbols) => ({
          icon: toIcon(SYMBOL_CHOICES[symbols].icon),
          label: SYMBOL_CHOICES[symbols].label,
          radio: true,
          value: `symbols:${symbols}`,
        })),
        icon: toIcon(Sparkles),
        label: "Symbols",
        value: SYMBOLS_BRANCH,
      },
      {
        icon: toIcon(Palette),
        label: "Colors",
        value: "colors",
      },
      ...(isMetricLayout(choices.layout)
        ? [
            {
              icon: toIcon(GitCompareArrows),
              label: "Compare to previous period",
              value: "compare",
            },
          ]
        : []),
      {
        children: createSkyItems(choices.listing),
        icon: toIcon(Galaxy),
        label: "Skyfield",
        value: "branch:sky",
      },
    ]);
  }

  /**
   * What to tick in the list for the choices the link makes.
   */
  function toDisplayValue(choices: DisplayChoices): string[] {
    return [
      `symbols:${choices.symbols}`,
      ...(choices.colors ? ["colors"] : []),
      ...(choices.compare && isMetricLayout(choices.layout) ? ["compare"] : []),
      `constellations:${describeConstellations(choices.sky.constellations)}`,
      ...toSkyValue(choices.sky, choices.listing),
    ];
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    applyDisplayLeaf,
    createDisplayItems,
    describeConstellations,
    findToggledLeaf,
    isDisplayChoice,
    toDisplayValue,
  };
}

// 🔏 Private Functions

/**
 * Names a choice of figures as the list offers it, or custom when it is none of them.
 */
function describeConstellations(words: readonly string[]): string {
  return (
    CONSTELLATION_CHOICES.find(
      (choice) => choice.words.join(",") === words.join(","),
    )?.value ?? "custom"
  );
}

/**
 * The nodes with a description beneath each, from its value unless it has one.
 */
function describeItems(nodes: readonly CascaderNode[]): CascaderNode[] {
  const described: CascaderNode[] = [];

  for (const node of nodes) {
    const description = node.description ?? DISPLAY_DESCRIPTIONS[node.value];

    described.push({
      ...node,
      ...(description === undefined ? {} : { description }),
      ...(node.children === undefined
        ? {}
        : { children: describeItems(node.children) }),
    });
  }

  return described;
}

/**
 * The one choice a click added to or took from what was ticked.
 */
function findToggledLeaf(
  previous: readonly string[],
  next: readonly string[],
): string | undefined {
  return [
    ...previous.filter((leaf) => !next.includes(leaf)),
    ...next.filter((leaf) => !previous.includes(leaf)),
  ][0];
}

/**
 * Whether a row can be picked: every one but the branches that only group.
 */
function isDisplayChoice(node: Readonly<CascaderNode>): boolean {
  return !node.value.startsWith("branch:");
}

/**
 * An icon as the element a node draws.
 */
function toIcon(icon: LucideIcon): CascaderNode["icon"] {
  return createElement(icon, { "aria-hidden": "true" });
}

/**
 * Writes a choice to the link: a switch flips, and one of several is set, so clearing the one set changes nothing.
 */
function writeDisplayLeaf(
  tools: Readonly<{
    applySkyLeaf: UseCalendarDisplaySkyResult["applySkyLeaf"];
    controls: UseSkyfieldControlsResult;
  }>,
  leaf: string,
  context: Readonly<{
    choices: DisplayChoices;
    handlers: UseCalendarDisplayResult["handlers"];
    onSkyChange: (change: SkySearchChange) => void;
  }>,
): void {
  const { choices, handlers, onSkyChange } = context;
  const { applySkyLeaf, controls } = tools;
  const skyContext = {
    listing: choices.listing,
    onSkyChange,
    settings: choices.sky,
  };
  const colon = leaf.indexOf(":");
  const group = colon === -1 ? leaf : leaf.slice(0, colon);
  const value = colon === -1 ? "" : leaf.slice(colon + 1);
  const actions: Readonly<Record<string, () => void>> = {
    colors: () => {
      handlers.handleColorsChange(!choices.colors);
    },
    compare: () => {
      handlers.handleCompareChange(!choices.compare);
    },
    constellation: () => {
      applySkyLeaf(group, value, skyContext);
    },
    constellations: () => {
      const choice = CONSTELLATION_CHOICES.find(
        (candidate) => candidate.value === value,
      );

      if (choice !== undefined) {
        onSkyChange(controls.toConstellationsChange(choice.words));
      }
    },
    setting: () => {
      applySkyLeaf(group, value, skyContext);
    },
    sky: () => {
      if (value === "visible") {
        onSkyChange(controls.toVisibilityChange(choices.sky.off));
      } else if (value === "ecliptic") {
        onSkyChange(controls.toEclipticChange(!choices.sky.ecliptic));
      } else {
        applySkyLeaf(group, value, skyContext);
      }
    },
    symbols: () => {
      handlers.handleSymbolsChange(value === "emojis" ? "emojis" : "glyphs");
    },
  };

  actions[group]?.();
}
