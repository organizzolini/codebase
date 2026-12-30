import { useSkyfieldGesturePreview } from "../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview";
import { useSkyfieldPendingWrite } from "../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-pending-write/use-skyfield-pending-write";
import {
  SKYFIELD_ALTITUDES,
  SKYFIELD_PROJECTION_FAMILIES,
} from "../../../../../skyfield/components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import { useSkyfieldGeometry } from "../../../../../skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldTarget } from "../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target";
import {
  DEFAULT_OPTIONS,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
  WIDEST_FIELDS_OF_VIEW,
} from "../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import type { SkyfieldViewPosition } from "../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/use-skyfield-explorer.types";
import type {
  SkyfieldDialModel,
  UseSkyfieldDialsParameters,
  UseSkyfieldDialsResult,
} from "./use-skyfield-dials.types";

// 🧩 Hook

/**
 * Builds the camera's dials, which move the sky live and write the link once they rest, as a drag does.
 */
export function useSkyfieldDials(
  parameters: Readonly<UseSkyfieldDialsParameters>,
): UseSkyfieldDialsResult {
  const { camera, formatZoom, viewed } = parameters;

  // 🪝 Hooks
  const { wrapLongitude } = useSkyfieldGeometry();
  const { target } = useSkyfieldTarget();
  const { stateReference, toCameraPose, writePending, writeViewPosition } =
    useSkyfieldPendingWrite(target, viewed.projection);
  const { preview } = useSkyfieldGesturePreview(
    toCameraPose,
    viewed.projection,
  );

  // 🏗 Setup
  const { maximum, minimum, offset } = SKYFIELD_ALTITUDES[viewed.projection];
  const pan = (moved: Partial<SkyfieldViewPosition>): void => {
    const state = stateReference.current;

    preview.schedulePreview(
      { ...preview.readGestureStart(state), ...moved },
      { panned: true, state, writeViewPosition },
    );
  };
  const onRelease = (): void => {
    writePending(stateReference.current, writeViewPosition);
  };
  const sliders: Omit<SkyfieldDialModel, "onRelease" | "strip">[] = [
    {
      maximum,
      minimum,
      onValueChange: (value) => {
        pan({ bottomAltitudeDegrees: value - offset });
      },
      step: 1,
      toText: (value) => `${Math.round(value)}°`,
      value: viewed.bottomAltitudeDegrees + offset,
    },
    // Panning right lowers the longitude, so the slider runs backwards.
    // Its ends would be the same place, so it stops a degree short of one.
    {
      maximum: 179,
      minimum: -180,
      onValueChange: (value) => {
        pan({ longitudeDegrees: wrapLongitude(-value) });
      },
      step: 1,
      toText: (value) => `${Math.round(wrapLongitude(-value))}°`,
      value: -viewed.longitudeDegrees,
    },
    // Each doubling takes the same distance.
    {
      maximum: toZoomPlace(MINIMUM_FIELD_OF_VIEW_DEGREES),
      minimum: toZoomPlace(
        WIDEST_FIELDS_OF_VIEW[SKYFIELD_PROJECTION_FAMILIES[viewed.projection]],
      ),
      onValueChange: (value) => {
        preview.previewZoom(toFieldOfView(value), {
          state: stateReference.current,
          writeViewPosition,
        });
      },
      step: 0.01,
      toText: (value) => formatZoom(toFieldOfView(value)),
      value: toZoomPlace(viewed.verticalFieldOfViewDegrees),
    },
  ];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dials: sliders.flatMap((slider, index) => {
      const strip = camera[index];

      return strip ? [{ ...slider, onRelease, strip }] : [];
    }),
  };
}

// 🔏 Private Functions

/** The field of view at a place on the zoom slider. */
function toFieldOfView(place: number): number {
  return DEFAULT_OPTIONS.verticalFieldOfViewDegrees / 2 ** place;
}

/** Where a field of view sits on the zoom slider, 1× at 0. */
function toZoomPlace(degrees: number): number {
  return Math.log2(DEFAULT_OPTIONS.verticalFieldOfViewDegrees / degrees);
}
