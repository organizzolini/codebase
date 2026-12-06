import { useRouterState } from "@tanstack/react-router";
import {
  useEffect,
  useMemo,
  useRef as useReference,
  useState,
  useSyncExternalStore,
} from "react";

import { queryApi } from "../../../components/calendar/events-calendar/components/events-api/events-api.utilities";
import { SkyfieldDocument } from "../../../graphql/generated/operations";

import { useWindowSize } from "./hooks/use-window-size/use-window-size";
import {
  describeSkyfieldProblems,
  findUnknownConstellationNames,
  isFieldOfViewCut,
  isReducedMotion,
  readSkyfieldOverrides,
  subscribeToReducedMotion,
  toSkyfieldDrawing,
  toSkyfieldInput,
} from "./use-skyfield.utilities";

import type { SkyfieldQuery } from "../../../graphql/generated/operations";
import type { UseSkyfieldResult } from "./use-skyfield.types";

// 🧩 Hook

/**
 * Asks the API for the skyfield behind the page as an SVG, keeping the last one until the next arrives.
 */
export function useSkyfield(): UseSkyfieldResult {
  // 🪝 Hooks
  // The router's state and not a match's search, since the root shell that
  // mounts the backdrop is rendered outside every match.
  // Without the opacities, which the page applies, so moving one does not
  // ask the API for the same sky again.
  const overrides = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => toSkyfieldDrawing(readSkyfieldOverrides(state.location.search)),
    structuralSharing: true,
  });
  const { size } = useWindowSize();
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    isReducedMotion,
    () => false,
  );
  const [built, setBuilt] = useState<SkyfieldQuery["skyfield"]>();
  const warned = useReference(new Set<string>());

  // 🏗 Setup
  const hidden = overrides.off || overrides.latitudeDegrees <= 0;
  const input = useMemo(
    () =>
      size === undefined || hidden
        ? undefined
        : toSkyfieldInput(overrides, { size, still: reducedMotion }),
    [hidden, overrides, reducedMotion, size],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // The sky for each input the page settles on, the latest answer winning.
  useEffect(() => {
    let mounted = true;

    if (input !== undefined) {
      queryApi(SkyfieldDocument, { input })
        .then(({ skyfield }) => {
          if (mounted) {
            setBuilt(skyfield);
          }
        })
        .catch((error: unknown) => {
          console.error("The skyfield could not be loaded", error);
        });
    }

    return () => {
      mounted = false;
    };
  }, [input]);

  // A field of view that would put the pole on screen is reduced, and says
  // so when the cut is more than the pole's own margin.
  useEffect(() => {
    if (
      built !== undefined &&
      isFieldOfViewCut(built.measurements, overrides.verticalFieldOfViewDegrees)
    ) {
      console.warn(
        `The skyfield's field of view was reduced to ${built.measurements.fieldOfViewLimitDegrees.toFixed(1)} degrees to keep the pole off screen`,
      );
    }
  }, [built, overrides.verticalFieldOfViewDegrees]);

  // A line style key the link gives a value it cannot read, and a
  // constellation it names that has no figure, are left out, and said so once.
  useEffect(() => {
    for (const message of describeSkyfieldProblems(
      overrides.rejectedKeys,
      findUnknownConstellationNames(overrides.constellations),
    )) {
      if (!warned.current.has(message)) {
        warned.current.add(message);
        console.warn(message);
      }
    }
  }, [overrides]);

  // 🎁 Result
  return { sky: hidden ? undefined : built?.svg };
}
