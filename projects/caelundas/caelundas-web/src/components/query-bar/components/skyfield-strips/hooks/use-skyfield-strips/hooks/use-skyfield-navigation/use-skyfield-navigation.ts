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

import { useSkyfieldPlayback } from "../../../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import {
  SKYFIELD_ALTITUDES,
  SKYFIELD_PROJECTION_FAMILIES,
} from "../../../../../../../skyfield/components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import { useSkyfieldGeometry } from "../../../../../../../skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import {
  ALTITUDE_STEP_FRACTION,
  DEFAULT_OPTIONS,
  LONGITUDE_STEP_FRACTION,
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
  SKYFIELD_PLAYBACK_SPEEDS,
  WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
  WHOLE_ECLIPTIC_FIELD_OF_VIEW,
  WIDEST_FIELDS_OF_VIEW,
  ZOOM_STEP_FACTOR,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import { ANGLE_SLIDERS } from "../../../../../../hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.constants";
import { SKY_DESCRIPTIONS } from "../../../../../../hooks/use-sky-rows/use-sky-rows.constants";
import { SKYFIELD_STRIP_PLACEHOLDERS } from "../../use-skyfield-strips.constants";

import type { SkyfieldPlaybackState } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type {
  PlaybackControls,
  StripContext,
  UseSkyfieldNavigationParameters,
  UseSkyfieldNavigationResult,
} from "./use-skyfield-navigation.types";
import type {
  QueryMenuModel,
  QueryMenuNode,
  QueryStripModel,
} from "@codebase/presentation";
import type { LucideIcon } from "lucide-react";

// 🧩 Hook

/**
 * Builds the Play, Altitude, Longitude, and Zoom stepper strips for the Skyfield toolbar.
 */
export function useSkyfieldNavigation(
  parameters: Readonly<UseSkyfieldNavigationParameters>,
): UseSkyfieldNavigationResult {
  // 🪝 Hooks
  const { clampNumber, roundAngle, wrapLongitude } = useSkyfieldGeometry();
  const {
    resetSkyfieldPlayback,
    setSkyfieldPlaybackSpeed,
    toggleSkyfieldPlayback,
    toggleSkyfieldPlaybackLoop,
  } = useSkyfieldPlayback();

  // 🏗 Setup
  const playbackStrip = buildPlaybackStrip(parameters.playback, {
    resetSkyfieldPlayback,
    setSkyfieldPlaybackSpeed,
    toggleSkyfieldPlayback,
    toggleSkyfieldPlaybackLoop,
  });
  const context = { ...parameters, clampNumber, roundAngle, wrapLongitude };
  const altitude = buildAltitudeStrip(context);
  const longitude = buildLongitudeStrip(context);
  const zoom = buildZoomStrip(context);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatZoom,
    playbackStrip,
    strips: [altitude, longitude, zoom],
    timestamp: formatPlaybackTimestamp(parameters.playback.currentTimeMs),
  };
}

// 🔏 Private Functions

/** Builds the Altitude stepper strip and center-pole preset menu. */
function buildAltitudeStrip(context: Readonly<StripContext>): QueryStripModel {
  const {
    centerAltitude,
    change,
    clampNumber,
    controls,
    roundAngle,
    settings,
  } = context;
  const step = Math.max(
    2,
    Math.min(
      10,
      Math.round(settings.verticalFieldOfViewDegrees * ALTITUDE_STEP_FRACTION),
    ),
  );
  const { maximum, minimum, offset } = SKYFIELD_ALTITUDES[settings.projection];
  const stepAltitude = (delta: number): void => {
    const next = clampNumber(
      roundAngle(settings.bottomAltitudeDegrees + delta),
      minimum - offset,
      maximum - offset,
    );

    change(controls.toSkyParameterChange("skyfield.altBottom", next));
  };

  return buildStepperStrip({
    icon: ArrowUpDown,
    menu: createSliderMenu({
      items: [
        {
          label: "Center pole (90°)",
          note: "Center the North Celestial Pole and whole sky dome.",
          value: "preset:pole",
        },
        ...toSliderNodes(context, "skyfield.altBottom"),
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
      settings.bottomAltitudeDegrees >= maximum - offset
        ? undefined
        : () => {
            stepAltitude(step);
          },
    onPrevious:
      settings.bottomAltitudeDegrees <= minimum - offset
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

/** Builds the Longitude stepper strip and slider menu. */
function buildLongitudeStrip(context: Readonly<StripContext>): QueryStripModel {
  const { change, controls, settings, wrapLongitude } = context;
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
      items: toSliderNodes(context, "skyfield.lon"),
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
  {
    resetSkyfieldPlayback,
    setSkyfieldPlaybackSpeed,
    toggleSkyfieldPlayback,
    toggleSkyfieldPlaybackLoop,
  }: Readonly<PlaybackControls>,
): QueryStripModel {
  const speedPrefix = "speed:";
  const currentValue = [
    `${speedPrefix}${playback.speed}`,
    ...(playback.loop ? ["playback:loop"] : []),
  ];
  const timestamp = formatPlaybackTimestamp(playback.currentTimeMs);
  const valueLabel = `${timestamp} · ${playback.speed}/s`;
  const menu: QueryMenuModel = {
    items: [
      ...SKYFIELD_PLAYBACK_SPEEDS.map((entry) => ({
        label: entry.label,
        note: entry.description,
        radio: true,
        value: `${speedPrefix}${entry.value}`,
      })),
      {
        label: "Loop",
        note: "Restart from the range start when reaching the end.",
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
        : () => {
            resetSkyfieldPlayback();
          },
    onPrevious: () => {
      toggleSkyfieldPlayback();
    },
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
            // A preset leaves the menu open, though it picks one.
            closeOnPick: false,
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

/** Builds the Zoom stepper strip and whole-ecliptic/default preset menu. */
function buildZoomStrip(context: Readonly<StripContext>): QueryStripModel {
  const { change, clampNumber, controls, roundAngle, settings } = context;
  const widest =
    WIDEST_FIELDS_OF_VIEW[SKYFIELD_PROJECTION_FAMILIES[settings.projection]];
  const stepZoom = (factor: number): void => {
    const next = clampNumber(
      roundAngle(settings.verticalFieldOfViewDegrees * factor),
      MINIMUM_FIELD_OF_VIEW_DEGREES,
      widest,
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
      items: [
        {
          label: "Full sky (0.2×)",
          note: "Zoom out completely to show the full sky.",
          value: "preset:sky",
        },
        {
          label: "Whole ecliptic (0.4×)",
          note: "Zoom out and center Polaris to show the full ecliptic.",
          value: "preset:ecliptic",
        },
        {
          label: "Default view (1×)",
          note: "Return to 1× zoom and default framing.",
          value: "preset:default",
        },
        ...toSliderNodes(context, "skyfield.vFov"),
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
      settings.verticalFieldOfViewDegrees >= widest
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
    items: readonly QueryMenuNode[];
    onPick?: (picked: string) => void;
    placeholder: string;
  }>,
): QueryMenuModel {
  return {
    items: options.items,
    multiple: false,
    onValueChange: ([picked = ""]) => {
      options.onPick?.(picked);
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

/** The slider row of one sky key, written as it is dragged. */
function toSliderNodes(
  context: Readonly<UseSkyfieldNavigationParameters>,
  key: string,
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const slider of ANGLE_SLIDERS) {
    if (slider.key === key) {
      nodes.push({
        input: {
          kind: "slider",
          maximum: slider.maximum,
          minimum: slider.minimum,
          onValueChange: (next) => {
            context.change(
              context.controls.toSkyParameterChange(slider.key, next),
            );
          },
          step: slider.step,
          unit: slider.unit,
          value: context.settings[slider.field],
        },
        label: slider.label,
        note: SKY_DESCRIPTIONS[slider.key],
        value: slider.key,
      });
    }
  }

  return nodes;
}
