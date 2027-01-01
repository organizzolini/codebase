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

import { useSkyfieldPlayback } from "../../../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldGeometry } from "../../../../../../../skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import {
  SKYFIELD_ALTITUDES,
  SKYFIELD_HALF_MAPS,
  SKYFIELD_PROJECTION_FAMILIES,
  WIDEST_FIELDS_OF_VIEW,
} from "../../../../../../../skyfield/hooks/use-skyfield/projection-tables.constants";
import {
  ALTITUDE_STEP_FRACTION,
  DEFAULT_OPTIONS,
  LONGITUDE_STEP_FRACTION,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
  SKYFIELD_PLAYBACK_SPEEDS,
  WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
  WHOLE_ECLIPTIC_FIELD_OF_VIEW,
  ZOOM_STEP_FACTOR,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import { ANGLE_SLIDERS } from "../../../../../../hooks/use-settings-rows/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.constants";
import { SKY_DESCRIPTIONS } from "../../../../../../hooks/use-settings-rows/use-settings-rows.constants";
import { SKYFIELD_STRIP_PLACEHOLDERS } from "../../use-skyfield-strips.constants";

import { useStepperStrip } from "./hooks/use-stepper-strip/use-stepper-strip";

import type { SkyfieldPlaybackState } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { SkySearchChange } from "../../../../../../hooks/use-settings-rows/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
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
  const { buildStepperStrip } = useStepperStrip();

  // 🏗 Setup
  const playbackStrip = buildPlaybackStrip(parameters.playback, {
    buildStepperStrip,
    resetSkyfieldPlayback,
    setSkyfieldPlaybackSpeed,
    toggleSkyfieldPlayback,
    toggleSkyfieldPlaybackLoop,
  });
  const context = {
    ...parameters,
    buildStepperStrip,
    clampNumber,
    roundAngle,
    wrapLongitude,
  };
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

/** Builds the Altitude stepper strip and its centering preset; a map holding the whole sky has no altitude to set. */
function buildAltitudeStrip(context: Readonly<StripContext>): QueryStripModel {
  const {
    buildStepperStrip,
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
  const center =
    SKYFIELD_PROJECTION_FAMILIES[settings.projection] === "polar"
      ? {
          label: "Center pole (90°)",
          note: `Center the celestial ${settings.pole} pole and the sky around it.`,
        }
      : {
          label: "Center equator (0°)",
          note: "Center the celestial equator, halfway between the poles.",
        };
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
    menu:
      maximum === minimum
        ? undefined
        : createSliderMenu({
            items: [
              { ...center, value: "preset:center" },
              ...toSliderNodes(context, "skyfield.altBottom"),
            ],
            onPick: (picked) => {
              if (picked === "preset:center") change(toCenterChange(context));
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
  const { buildStepperStrip, change, controls, settings, wrapLongitude } =
    context;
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
    buildStepperStrip,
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

/** Builds the Zoom stepper strip and its preset menu. */
function buildZoomStrip(context: Readonly<StripContext>): QueryStripModel {
  const {
    buildStepperStrip,
    change,
    clampNumber,
    controls,
    roundAngle,
    settings,
  } = context;
  const family = SKYFIELD_PROJECTION_FAMILIES[settings.projection];
  const widest = WIDEST_FIELDS_OF_VIEW[settings.projection];
  // A map of half the sky about a pole stops short of the ecliptic's far side.
  const hasEcliptic =
    family === "polar" && !SKYFIELD_HALF_MAPS.includes(settings.projection);
  const stepZoom = (factor: number): void => {
    const next = clampNumber(
      roundAngle(settings.verticalFieldOfViewDegrees * factor),
      MINIMUM_FIELD_OF_VIEW_DEGREES,
      widest,
    );

    change(controls.toSkyParameterChange("skyfield.vFov", next));
  };

  const center = toCenterChange(context);
  const presets: Readonly<Record<string, Record<string, unknown>>> = {
    "preset:default": {
      "skyfield.altBottom": undefined,
      "skyfield.vFov": undefined,
    },
    "preset:ecliptic": {
      ...center,
      ...controls.toSkyParameterChange(
        "skyfield.vFov",
        WHOLE_ECLIPTIC_FIELD_OF_VIEW,
      ),
    },
    "preset:sky": {
      ...center,
      ...controls.toSkyParameterChange("skyfield.vFov", widest),
    },
  };

  return buildStepperStrip({
    icon: ZoomIn,
    menu: createSliderMenu({
      items: [
        {
          label: `Full sky (${formatZoom(widest)})`,
          note: "Zoom out completely to show the full sky.",
          value: "preset:sky",
        },
        ...(hasEcliptic
          ? [
              {
                label: "Whole ecliptic (0.4×)",
                note: "Zoom out and center the pole to show the full ecliptic.",
                value: "preset:ecliptic",
              },
            ]
          : []),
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

/** The change that centers a map's pole or equator; none on an ellipse. */
function toCenterChange({
  controls,
  settings,
}: Readonly<UseSkyfieldNavigationParameters>): SkySearchChange {
  const family = SKYFIELD_PROJECTION_FAMILIES[settings.projection];

  return family === "ellipse"
    ? {}
    : controls.toSkyParameterChange(
        "skyfield.altBottom",
        family === "polar" ? WHOLE_ECLIPTIC_ALTITUDE_OFFSET : 0,
      );
}

/** The slider row of one sky key, written as it is dragged. */
function toSliderNodes(
  context: Readonly<UseSkyfieldNavigationParameters>,
  key: string,
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];
  const { projection } = context.settings;

  for (const slider of ANGLE_SLIDERS) {
    if (slider.key === key) {
      const isAltitude = key === "skyfield.altBottom";
      // An unrolled map's altitude is the declination in its middle.
      const isDeclination =
        isAltitude &&
        SKYFIELD_PROJECTION_FAMILIES[projection] === "cylindrical";
      // Shown as the altitude in the middle, which the link counts from its default.
      const { maximum, minimum, offset } = isAltitude
        ? SKYFIELD_ALTITUDES[projection]
        : { ...slider, offset: 0 };

      nodes.push({
        input: {
          kind: "slider",
          maximum,
          minimum,
          onValueChange: (next) => {
            context.change(
              context.controls.toSkyParameterChange(slider.key, next - offset),
            );
          },
          step: slider.step,
          unit: slider.unit,
          value: context.settings[slider.field] + offset,
        },
        label: isDeclination ? "Center declination" : slider.label,
        note: isDeclination
          ? "The declination in the middle of the view."
          : SKY_DESCRIPTIONS[slider.key],
        value: slider.key,
      });
    }
  }

  return nodes;
}
