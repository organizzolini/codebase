import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ZoomIn,
} from "lucide-react";
import { createElement } from "react";

import {
  resetSkyfieldPlayback,
  setSkyfieldPlaybackSpeed,
  toggleSkyfieldPlayback,
  toggleSkyfieldPlaybackLoop,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  clampNumber,
  roundAngle,
  wrapLongitude,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  ALTITUDE_STEP_FRACTION,
  DEFAULT_OPTIONS,
  LONGITUDE_STEP_FRACTION,
  MAXIMUM_ALTITUDE_OFFSET_DEGREES,
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  MINIMUM_ALTITUDE_OFFSET_DEGREES,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
  SKYFIELD_PLAYBACK_SPEEDS,
  WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
  WHOLE_ECLIPTIC_FIELD_OF_VIEW,
  ZOOM_STEP_FACTOR,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { ANGLE_SLIDERS } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.constants";
import { DISPLAY_DESCRIPTIONS } from "../../../../../../hooks/use-display-strip/use-display-strip.constants";
import { SKYFIELD_STRIP_PLACEHOLDERS } from "../../use-skyfield-strips.constants";

import type { SkyfieldPlaybackState } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { QueryMenuInput } from "../../../../../../../query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.types";
import type {
  QueryMenuModel,
  QueryStripModel,
} from "../../../../../query-strip/query-strip.types";
import type {
  UseSkyfieldNavigationParameters,
  UseSkyfieldNavigationResult,
} from "./use-skyfield-navigation.types";
import type { CascaderNode } from "@codebase/presentation";
import type { LucideIcon } from "lucide-react";

// 🧩 Hook

/**
 * Builds the Play, Altitude, Longitude, and Zoom stepper strips for the Skyfield toolbar.
 */
export function useSkyfieldNavigation(
  parameters: Readonly<UseSkyfieldNavigationParameters>,
): UseSkyfieldNavigationResult {
  // 🪝 Hooks

  // 🏗 Setup
  const inputs = parameters.inputs ?? buildAngleSliderInputs(parameters);
  const resolved = { ...parameters, inputs };
  const playbackStrip = buildPlaybackStrip(resolved.playback);
  const altitude = buildAltitudeStrip(resolved);
  const longitude = buildLongitudeStrip(resolved);
  const zoom = buildZoomStrip(resolved);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { playbackStrip, strips: [altitude, longitude, zoom] };
}

// 🔏 Private Functions

/** Builds the Altitude stepper strip and center-pole preset menu. */
function buildAltitudeStrip(
  context: Readonly<
    UseSkyfieldNavigationParameters & {
      inputs: Readonly<Record<string, QueryMenuInput>>;
    }
  >,
): QueryStripModel {
  const { centerAltitude, change, controls, inputs, settings } = context;
  const step = Math.max(
    2,
    Math.min(
      10,
      Math.round(settings.verticalFieldOfViewDegrees * ALTITUDE_STEP_FRACTION),
    ),
  );
  const stepAltitude = (delta: number): void => {
    const next = clampNumber(
      roundAngle(settings.bottomAltitudeDegrees + delta),
      MINIMUM_ALTITUDE_OFFSET_DEGREES,
      MAXIMUM_ALTITUDE_OFFSET_DEGREES,
    );

    change(controls.toSkyParameterChange("skyfield.altBottom", next));
  };

  return buildStepperStrip({
    icon: ArrowUpDown,
    menu: createSliderMenu({
      inputs,
      items: [
        {
          data: { action: true },
          description: "Center the North Celestial Pole and whole sky dome.",
          label: "Center pole (90°)",
          value: "preset:pole",
        },
        ...toSliderNodes(["skyfield.altBottom"]),
      ],
      onPick: (picked) => {
        if (picked === "preset:pole") {
          change(
            controls.toSkyParameterChange(
              "skyfield.altBottom",
              WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
            ),
          );
        }
      },
      placeholder: SKYFIELD_STRIP_PLACEHOLDERS.altitude,
    }),
    nextIcon: ChevronUp,
    nextLabel: "Pan up",
    onNext:
      settings.bottomAltitudeDegrees >= MAXIMUM_ALTITUDE_OFFSET_DEGREES
        ? undefined
        : () => {
            stepAltitude(step);
          },
    onPrevious:
      settings.bottomAltitudeDegrees <= MINIMUM_ALTITUDE_OFFSET_DEGREES
        ? undefined
        : () => {
            stepAltitude(-step);
          },
    previousIcon: ChevronDown,
    previousLabel: "Pan down",
    title: "Altitude",
    valueLabel: formatDegrees(centerAltitude),
  });
}

/** Builds slider menu inputs for the Altitude, Longitude, and Zoom controls without calling `useDisplaySky`. */
function buildAngleSliderInputs(
  context: Readonly<UseSkyfieldNavigationParameters>,
): Record<string, QueryMenuInput> {
  const inputs: Record<string, QueryMenuInput> = {};

  for (const slider of ANGLE_SLIDERS) {
    inputs[slider.key] = {
      kind: "slider",
      maximum: slider.maximum,
      minimum: slider.minimum,
      onValueChange: (next) => {
        context.change(context.controls.toSkyParameterChange(slider.key, next));
      },
      step: slider.step,
      unit: slider.unit,
      value: context.settings[slider.field],
    };
  }

  return inputs;
}

/** Builds the Longitude stepper strip and slider menu. */
function buildLongitudeStrip(
  context: Readonly<
    UseSkyfieldNavigationParameters & {
      inputs: Readonly<Record<string, QueryMenuInput>>;
    }
  >,
): QueryStripModel {
  const { change, controls, inputs, settings } = context;
  const step = Math.max(
    2,
    Math.min(
      15,
      Math.round(settings.verticalFieldOfViewDegrees * LONGITUDE_STEP_FRACTION),
    ),
  );

  return buildStepperStrip({
    icon: Compass,
    menu: createSliderMenu({
      inputs,
      items: toSliderNodes(["skyfield.lon"]),
      placeholder: SKYFIELD_STRIP_PLACEHOLDERS.longitude,
    }),
    nextIcon: ChevronRight,
    nextLabel: "Pan right",
    onNext: () => {
      change(
        controls.toSkyParameterChange(
          "skyfield.lon",
          wrapLongitude(settings.longitudeDegrees - step),
        ),
      );
    },
    onPrevious: () => {
      change(
        controls.toSkyParameterChange(
          "skyfield.lon",
          wrapLongitude(settings.longitudeDegrees + step),
        ),
      );
    },
    previousIcon: ChevronLeft,
    previousLabel: "Pan left",
    title: "Longitude",
    valueLabel: formatDegrees(settings.longitudeDegrees),
  });
}

/** Builds the Play/Pause stepper strip with speed radios and loop toggle. */
function buildPlaybackStrip(
  playback: Readonly<SkyfieldPlaybackState>,
): QueryStripModel {
  const speedPrefix = "speed:";
  const currentValue = [
    `${speedPrefix}${playback.speed}`,
    ...(playback.loop ? ["playback:loop"] : []),
  ];
  const timestamp = formatPlaybackTimestamp(playback.currentTimeMs);
  const valueLabel = `${timestamp} · ${playback.speed}/s`;
  const menu: QueryMenuModel = {
    cascade: false,
    items: [
      ...SKYFIELD_PLAYBACK_SPEEDS.map((entry) => ({
        description: entry.description,
        label: entry.label,
        radio: true,
        value: `${speedPrefix}${entry.value}`,
      })),
      {
        description: "Restart from the range start when reaching the end.",
        label: "Loop",
        value: "playback:loop",
      },
    ],
    multiple: true,
    onValueChange: (next) => {
      const added = next.find((item) => !currentValue.includes(item));

      if (added?.startsWith(speedPrefix) === true) {
        const pickedSpeed = SKYFIELD_PLAYBACK_SPEEDS.find(
          (entry) => entry.value === added.slice(speedPrefix.length),
        )?.value;

        if (pickedSpeed !== undefined) {
          setSkyfieldPlaybackSpeed(pickedSpeed);
        }
      } else if (next.includes("playback:loop") !== playback.loop) {
        toggleSkyfieldPlaybackLoop();
      }
    },
    placeholder: SKYFIELD_STRIP_PLACEHOLDERS.playback,
    value: currentValue,
  };

  return buildStepperStrip({
    icon: playback.playing ? Pause : Play,
    menu,
    nextIcon: RotateCcw,
    nextLabel: "Reset to range start",
    onNext:
      playback.currentTimeMs <= playback.rangeStartMs
        ? undefined
        : resetSkyfieldPlayback,
    onPrevious: toggleSkyfieldPlayback,
    previousIcon: playback.playing ? Pause : Play,
    previousLabel: playback.playing ? "Pause playback" : "Play range",
    title: "Play",
    valueLabel,
  });
}

/** Builds a standard `QueryStripModel` with previous, value-menu, and next segments. */
function buildStepperStrip(
  spec: Readonly<{
    icon: LucideIcon;
    menu: QueryMenuModel;
    nextIcon: LucideIcon;
    nextLabel: string;
    onNext: (() => void) | undefined;
    onPrevious: (() => void) | undefined;
    previousIcon: LucideIcon;
    previousLabel: string;
    title: string;
    valueLabel: string;
  }>,
): QueryStripModel {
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
    hint: undefined,
    icon: spec.icon,
    menu: spec.menu,
    names: [spec.valueLabel],
    title: spec.title,
  };
}

/** Builds the Zoom stepper strip and whole-ecliptic/default preset menu. */
function buildZoomStrip(
  context: Readonly<
    UseSkyfieldNavigationParameters & {
      inputs: Readonly<Record<string, QueryMenuInput>>;
    }
  >,
): QueryStripModel {
  const { change, controls, inputs, settings } = context;
  const stepZoom = (factor: number): void => {
    const next = clampNumber(
      roundAngle(settings.verticalFieldOfViewDegrees * factor),
      MINIMUM_FIELD_OF_VIEW_DEGREES,
      MAXIMUM_FIELD_OF_VIEW_DEGREES,
    );

    change(controls.toSkyParameterChange("skyfield.vFov", next));
  };

  const centerPole = controls.toSkyParameterChange(
    "skyfield.altBottom",
    WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
  );
  const presets: Readonly<Record<string, Record<string, unknown>>> = {
    "preset:default": {
      "skyfield.altBottom": undefined,
      "skyfield.vFov": undefined,
    },
    "preset:ecliptic": {
      ...centerPole,
      ...controls.toSkyParameterChange(
        "skyfield.vFov",
        WHOLE_ECLIPTIC_FIELD_OF_VIEW,
      ),
    },
    "preset:sky": {
      ...centerPole,
      ...controls.toSkyParameterChange(
        "skyfield.vFov",
        MAXIMUM_FIELD_OF_VIEW_DEGREES,
      ),
    },
  };

  return buildStepperStrip({
    icon: ZoomIn,
    menu: createSliderMenu({
      inputs,
      items: [
        {
          data: { action: true },
          description: "Zoom out completely to show the full sky.",
          label: "Full sky (0.2×)",
          value: "preset:sky",
        },
        {
          data: { action: true },
          description: "Zoom out and center Polaris to show the full ecliptic.",
          label: "Whole ecliptic (0.4×)",
          value: "preset:ecliptic",
        },
        {
          data: { action: true },
          description: "Return to 1× zoom and default framing.",
          label: "Default view (1×)",
          value: "preset:default",
        },
        ...toSliderNodes(["skyfield.vFov"]),
      ],
      onPick: (picked) => {
        const next = presets[picked];

        if (next !== undefined) {
          change(next);
        }
      },
      placeholder: SKYFIELD_STRIP_PLACEHOLDERS.zoom,
    }),
    nextIcon: Plus,
    nextLabel: "Zoom in",
    onNext:
      settings.verticalFieldOfViewDegrees <= MINIMUM_FIELD_OF_VIEW_DEGREES
        ? undefined
        : () => {
            stepZoom(ZOOM_STEP_FACTOR);
          },
    onPrevious:
      settings.verticalFieldOfViewDegrees >= MAXIMUM_FIELD_OF_VIEW_DEGREES
        ? undefined
        : () => {
            stepZoom(1 / ZOOM_STEP_FACTOR);
          },
    previousIcon: Minus,
    previousLabel: "Zoom out",
    title: "Zoom",
    valueLabel: formatZoom(settings.verticalFieldOfViewDegrees),
  });
}

/** Builds a slider-backed menu with optional preset selection callback. */
function createSliderMenu(
  options: Readonly<{
    inputs: Readonly<Record<string, QueryMenuInput>>;
    items: readonly CascaderNode[];
    onPick?: (picked: string) => void;
    placeholder: string;
  }>,
): QueryMenuModel {
  return {
    cascade: false,
    inputs: options.inputs,
    items: options.items,
    multiple: true,
    onValueChange: (next) => {
      const picked = next.at(-1);

      if (picked !== undefined) {
        options.onPick?.(picked);
      }
    },
    placeholder: options.placeholder,
    value: [],
  };
}

/** Formats degrees rounded to the nearest integer. */
function formatDegrees(value: number): string {
  return `${String(Math.round(value))}°`;
}

/** Formats a UTC epoch timestamp as `YYYY-MM-DD HH:MM`, or an em-dash before a range loads. */
function formatPlaybackTimestamp(timeMs: number): string {
  if (timeMs <= 0) {
    return "—";
  }

  return new Date(timeMs).toISOString().slice(0, 16).replace("T", " ");
}

/** Formats zoom relative to the default 90° field of view. */
function formatZoom(verticalFieldOfViewDegrees: number): string {
  const factor =
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
    Math.max(MINIMUM_FIELD_OF_VIEW_DEGREES, verticalFieldOfViewDegrees);
  const rounded = Math.round(factor * 100) / 100;

  if (Number.isInteger(rounded)) {
    return `${String(rounded)}×`;
  }

  return `${rounded < 1 ? rounded.toFixed(2).replace(/0$/u, "") : rounded.toFixed(1)}×`;
}

/** Builds cascader nodes for a subset of sky slider keys. */
function toSliderNodes(keys: readonly string[]): CascaderNode[] {
  const nodes: CascaderNode[] = [];

  for (const slider of ANGLE_SLIDERS) {
    if (keys.includes(slider.key)) {
      const description = DISPLAY_DESCRIPTIONS[slider.key];

      nodes.push({
        ...(description === undefined ? {} : { description }),
        label: slider.label,
        value: slider.key,
      });
    }
  }

  return nodes;
}
