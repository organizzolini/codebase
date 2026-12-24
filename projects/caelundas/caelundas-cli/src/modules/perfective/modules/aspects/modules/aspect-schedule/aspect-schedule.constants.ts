// 🔐 Private Constants

import { angleByAspect, aspects, orbByAspect } from "../../aspects.constants";

// 🔑 Public Constants

/** The separations at which an aspect begins, is exact, or ends. */
export const ASPECT_BOUNDARY_ANGLES: readonly number[] = [
  ...new Set(
    aspects.flatMap((aspect) => [
      angleByAspect[aspect] - orbByAspect[aspect],
      angleByAspect[aspect],
      angleByAspect[aspect] + orbByAspect[aspect],
    ]),
  ),
];
