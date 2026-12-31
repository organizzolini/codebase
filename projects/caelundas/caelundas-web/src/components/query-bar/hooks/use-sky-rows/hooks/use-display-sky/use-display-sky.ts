import {
  SKYFIELD_PROJECTION_FAMILIES,
  SKYFIELD_WHEELS,
} from "../../../../../skyfield/hooks/use-skyfield/projection-tables.constants";
import {
  BACKDROP_OPTIONS,
  BACKGROUND_OPTIONS,
  CONSTELLATION_OPTIONS,
  ECLIPTIC_OPTIONS,
  SKY_DESCRIPTIONS,
  STAR_OPTIONS,
} from "../../use-sky-rows.constants";

import { useDisplayProjection } from "./hooks/use-display-projection/use-display-projection";
import {
  FAMILY_UNUSED_KEYS,
  STANDARD_PARALLEL_SLIDER,
} from "./hooks/use-skyfield-controls/skyfield-controls.constants";
import { useSkyfieldControls } from "./hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "./hooks/use-skyfield-settings/use-skyfield-settings";

import type { SkyOption } from "../../use-sky-rows.types";
import type { SkySliderControl } from "./hooks/use-skyfield-controls/skyfield-controls.types";
import type { SkyTools, UseDisplaySkyResult } from "./use-display-sky.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the Display menu's rows for the sky's settings, each a switch, slider or color picker written to the link.
 */
export function useDisplaySky(): UseDisplaySkyResult {
  // 🪝 Hooks
  const sky = useSkyfieldSettings();
  const controls = useSkyfieldControls();
  const projection = useDisplayProjection(sky);

  // 🏗 Setup
  const tools: SkyTools = {
    controls,
    family: SKYFIELD_PROJECTION_FAMILIES[sky.settings.projection],
    sky,
  };
  // Only an even grid has a parallel to choose.
  const parallel = toOptions(
    sky.settings.projection === "equirectangular"
      ? [{ control: STANDARD_PARALLEL_SLIDER, kind: "slider" }]
      : [],
    tools,
  );

  // 💪 Handlers
  const onPick = (leaf: string): void => {
    projection.onPick(leaf);
    pickLeaf(leaf, tools);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    backdrop: [
      toNode("Projection", "branch:projection", {
        children: projection.items,
      }),
      // Only a map centered on its pole has one to choose behind a layout.
      ...(SKYFIELD_WHEELS.includes(sky.settings.projection)
        ? projection.settings
        : []),
      ...parallel,
      ...toOptions(BACKDROP_OPTIONS, tools),
    ],
    background: toOptions(BACKGROUND_OPTIONS, tools),
    constellations: toOptions(CONSTELLATION_OPTIONS, tools),
    ecliptic: toOptions(ECLIPTIC_OPTIONS, tools),
    onPick,
    picked: projection.picked,
    projection: [...projection.settings, ...parallel],
    stars: toOptions(STAR_OPTIONS, tools),
  };
}

// 🔏 Private Functions

/**
 * Writes a pick of a switch to the link.
 */
function pickLeaf(leaf: string, tools: SkyTools): void {
  const { controls, sky } = tools;
  const { change, settings } = sky;
  const actions: Readonly<Record<string, () => void>> = {
    "signs:pie": () => {
      change({ "skyfield.signPie": settings.signPie ? undefined : true });
    },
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
    "sky:stars": () => {
      change({ "skyfield.stars": settings.stars ? false : undefined });
    },
    "sky:visible": () => {
      change(controls.toVisibilityChange(settings.off));
    },
  };

  actions[leaf]?.();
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
 * The rows of some options, without those that change nothing on the map drawn.
 */
function toOptions(
  options: readonly SkyOption[],
  tools: SkyTools,
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const option of options) {
    if (
      option.kind !== "slider" ||
      !FAMILY_UNUSED_KEYS[tools.family].includes(option.control.key)
    ) {
      nodes.push(toOptionNode(option, tools));
    }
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
  const { dividend, field, key, step } = control;
  const { controls, sky } = tools;
  const setting = sky.settings[field];

  return {
    kind: "slider",
    maximum: control.maximum,
    minimum: control.minimum,
    onValueChange: (next) => {
      sky.change(
        controls.toSkyParameterChange(
          key,
          dividend === undefined
            ? next
            : controls.roundToStep(dividend / next, 0.01),
        ),
      );
    },
    step,
    unit: control.unit,
    value:
      dividend === undefined
        ? setting
        : controls.roundToStep(dividend / setting, step),
  };
}
