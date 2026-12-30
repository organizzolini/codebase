import { Galaxy } from "lucide-react";
import { createElement } from "react";

import {
  CONSTELLATION_CHOICES,
  CONSTELLATION_OPTIONS,
  SKY_BRANCHES,
  SKY_DESCRIPTIONS,
} from "../../use-sky-rows.constants";

import { OPACITY_SLIDER } from "./hooks/use-skyfield-controls/skyfield-controls.constants";
import { useSkyfieldControls } from "./hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "./hooks/use-skyfield-settings/use-skyfield-settings";

import type { SkyBranch, SkyOption } from "../../use-sky-rows.types";
import type { SkySliderControl } from "./hooks/use-skyfield-controls/skyfield-controls.types";
import type { SkyTools, UseDisplaySkyResult } from "./use-display-sky.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the Skyfield's branch of the Display menu: its switches, figures and each setting as a slider or color picker, written to the link.
 */
export function useDisplaySky(): UseDisplaySkyResult {
  // 🪝 Hooks
  const sky = useSkyfieldSettings();
  const controls = useSkyfieldControls();

  // 🏗 Setup
  const tools: SkyTools = { controls, sky };
  const branches: QueryMenuNode[] = [];
  const options = toOptions(CONSTELLATION_OPTIONS, tools);

  for (const branch of SKY_BRANCHES) {
    branches.push(toBranch(branch, tools));
  }

  // 💪 Handlers
  const onPick = (leaf: string): boolean => pickLeaf(leaf, tools);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    item: {
      ...toNode("Skyfield", "branch:sky"),
      children: [
        toNode("Show the skyfield", "sky:visible"),
        toNode("Default skyfield", "sky:reset"),
        toNode(OPACITY_SLIDER.label, OPACITY_SLIDER.key, {
          input: toSliderInput(OPACITY_SLIDER, tools),
        }),
        toFigures(sky.constellations, options),
        ...branches,
      ],
      icon: createElement(Galaxy, { "aria-hidden": "true" }),
    },
    onPick,
    value: listTicked(tools),
  };
}

// 🔏 Private Functions

/**
 * What the figures drawn are named as: a choice the menu offers, or custom.
 */
function describeFigures(words: readonly string[]): string {
  return (
    CONSTELLATION_CHOICES.find(
      (choice) => choice.words.join(",") === words.join(","),
    )?.value ?? "custom"
  );
}

/**
 * The rows ticked: the switches, the figures chosen and each figure drawn.
 */
function listTicked(tools: SkyTools): string[] {
  const { controls, sky } = tools;
  const { constellations, settings } = sky;
  const ticked = [`constellations:${describeFigures(settings.constellations)}`];

  if (!settings.off) {
    ticked.push("sky:visible");
  }

  if (settings.ecliptic) {
    ticked.push("sky:ecliptic");
  }

  if (settings.lines) {
    ticked.push("sky:lines");
  }

  if (settings.boundaries) {
    ticked.push("sky:boundaries");
  }

  for (const name of controls.listShownFigures(
    settings.constellations,
    constellations,
  )) {
    ticked.push(`constellation:${name}`);
  }

  return ticked;
}

/**
 * Writes a pick of a Skyfield row to the link.
 */
function pickLeaf(leaf: string, tools: SkyTools): boolean {
  const { controls, sky } = tools;
  const { change, constellations, settings } = sky;
  const name = leaf.slice(leaf.indexOf(":") + 1);
  const choice = CONSTELLATION_CHOICES.find((entry) => entry.value === name);
  const actions: Readonly<Record<string, (() => void) | undefined>> = {
    "sky:boundaries": () => {
      change(controls.toBoundariesChange(!settings.boundaries));
    },
    "sky:constellationCards": () => {
      change({
        "skyfield.constellationCards": settings.constellationCards
          ? false
          : undefined,
      });
    },
    "sky:ecliptic": () => {
      change(controls.toEclipticChange(!settings.ecliptic));
    },
    "sky:lines": () => {
      change(controls.toLinesChange(!settings.lines));
    },
    "sky:reset": () => {
      change(controls.toResetChange());
    },
    "sky:starCards": () => {
      change({ "skyfield.starCards": settings.starCards ? false : undefined });
    },
    "sky:visible": () => {
      change(controls.toVisibilityChange(settings.off));
    },
  };
  const action = leaf.startsWith("constellation:")
    ? () => {
        change(
          controls.toConstellationsChange(
            controls.toggleFigure(
              settings.constellations,
              constellations,
              name,
            ),
          ),
        );
      }
    : leaf.startsWith("constellations:") && choice !== undefined
      ? () => {
          change(controls.toConstellationsChange(choice.words));
        }
      : actions[leaf];

  action?.();

  return action !== undefined;
}

/**
 * A branch of settings, each option a row holding its slider or color picker.
 */
function toBranch(branch: Readonly<SkyBranch>, tools: SkyTools): QueryMenuNode {
  const children: QueryMenuNode[] = [];

  for (const option of branch.options) {
    children.push(toOptionNode(option, tools));
  }

  return toNode(branch.label, branch.value, { children });
}

/**
 * The figures drawn: radios, the zodiac's and the others' as boxes, then the lines and boundaries options.
 */
function toFigures(
  listing: SkyTools["sky"]["constellations"],
  options: readonly QueryMenuNode[],
): QueryMenuNode {
  const choices: QueryMenuNode[] = [];
  const zodiac: QueryMenuNode[] = [];
  const others: QueryMenuNode[] = [];

  for (const choice of CONSTELLATION_CHOICES) {
    choices.push(
      toNode(choice.label, `constellations:${choice.value}`, { radio: true }),
    );
  }

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const constellation of listing) {
    (constellation.zodiac ? zodiac : others).push({
      label: constellation.name,
      value: `constellation:${constellation.name}`,
    });
  }

  return toNode("Constellations", "branch:constellations", {
    children: [
      ...choices,
      toNode("Zodiac figures", "branch:zodiac", { children: zodiac }),
      toNode("Other figures", "branch:others", { children: others }),
      ...options,
    ],
  });
}

/**
 * A row of the menu, noted from its value.
 */
function toNode(
  label: string,
  value: string,
  extra: Partial<QueryMenuNode> = {},
): QueryMenuNode {
  const note = SKY_DESCRIPTIONS[value];

  return {
    ...(note === undefined ? {} : { note }),
    ...extra,
    label,
    value,
  };
}

/**
 * The row an option is drawn as: its box, or the name its input sits beneath.
 */
function toOptionNode(
  option: Readonly<SkyOption>,
  tools: SkyTools,
): QueryMenuNode {
  if (option.kind === "checkbox") return toNode(option.label, option.value);

  const { key, label } = option.control;

  if (option.kind === "slider") {
    return toNode(label, key, {
      input: toSliderInput(option.control, tools),
    });
  }

  const { field } = option.control;

  return toNode(label, key, {
    input: {
      kind: "color",
      onValueChange: (next) => {
        tools.sky.change(tools.controls.toSkyParameterChange(key, next));
      },
      value: tools.sky.settings[field],
    },
  });
}

/**
 * The rows of some options.
 */
function toOptions(
  options: readonly SkyOption[],
  tools: SkyTools,
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const option of options) {
    nodes.push(toOptionNode(option, tools));
  }

  return nodes;
}

/**
 * A slider over a setting's declared range, writing a number to the link.
 */
function toSliderInput(
  control: Readonly<SkySliderControl>,
  tools: SkyTools,
): QueryMenuNode["input"] {
  return {
    kind: "slider",
    maximum: control.maximum,
    minimum: control.minimum,
    onValueChange: (next) => {
      tools.sky.change(tools.controls.toSkyParameterChange(control.key, next));
    },
    step: control.step,
    unit: control.unit,
    value: tools.sky.settings[control.field],
  };
}
