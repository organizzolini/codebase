import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Minus,
  Plus,
  ZoomIn,
} from "lucide-react";
import { createElement } from "react";

import {
  clampNumber,
  roundAngle,
  wrapLongitude,
} from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield-details.utilities";
import { DEFAULT_OPTIONS } from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { ANGLE_SLIDERS } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.constants";
import { DISPLAY_DESCRIPTIONS } from "../../../../../../hooks/use-display-strip/use-display-strip.constants";
import {
  ALTITUDE_STEP_FRACTION,
  LONGITUDE_STEP_FRACTION,
  MAXIMUM_ALTITUDE_OFFSET_DEGREES,
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  MINIMUM_ALTITUDE_OFFSET_DEGREES,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
  SKYFIELD_STRIP_PLACEHOLDERS,
  WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
  WHOLE_ECLIPTIC_FIELD_OF_VIEW,
  ZOOM_STEP_FACTOR,
} from "../../use-skyfield-strips.constants";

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
 * Builds the Altitude, Longitude, and Zoom stepper strips for the Skyfield toolbar.
 */
export function useSkyfieldNavigation(
  parameters: Readonly<UseSkyfieldNavigationParameters>,
): UseSkyfieldNavigationResult {
  // 🪝 Hooks

  // 🏗 Setup
  const altitude = buildAltitudeStrip(parameters);
  const longitude = buildLongitudeStrip(parameters);
  const zoom = buildZoomStrip(parameters);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { strips: [altitude, longitude, zoom] };
}

// 🔏 Private Functions

/** Builds the Altitude stepper strip and center-pole preset menu. */
function buildAltitudeStrip(
  context: Readonly<UseSkyfieldNavigationParameters>,
): QueryStripModel {
  const { centerAltitude, change, controls, inputs, settings } = context;
  const step = Math.max(
    5,
    Math.min(
      30,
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

/** Builds the Longitude stepper strip and slider menu. */
function buildLongitudeStrip(
  context: Readonly<UseSkyfieldNavigationParameters>,
): QueryStripModel {
  const { change, controls, inputs, settings } = context;
  const step = Math.max(
    5,
    Math.min(
      45,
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
  context: Readonly<UseSkyfieldNavigationParameters>,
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

  return buildStepperStrip({
    icon: ZoomIn,
    menu: createSliderMenu({
      inputs,
      items: [
        {
          description: "Zoom out and center Polaris to show the full ecliptic.",
          label: "Whole ecliptic (0.4×)",
          value: "preset:ecliptic",
        },
        {
          description: "Return to 1× zoom and default framing.",
          label: "Default view (1×)",
          value: "preset:default",
        },
        ...toSliderNodes(["skyfield.vFov"]),
      ],
      onPick: (picked) => {
        if (picked === "preset:ecliptic") {
          change({
            ...controls.toSkyParameterChange(
              "skyfield.altBottom",
              WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
            ),
            ...controls.toSkyParameterChange(
              "skyfield.vFov",
              WHOLE_ECLIPTIC_FIELD_OF_VIEW,
            ),
          });
        } else if (picked === "preset:default") {
          change({
            "skyfield.altBottom": undefined,
            "skyfield.vFov": undefined,
          });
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
