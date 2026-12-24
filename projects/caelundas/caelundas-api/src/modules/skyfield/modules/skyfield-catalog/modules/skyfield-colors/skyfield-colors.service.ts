import { Injectable } from "@nestjs/common";

import {
  COLOR_INDEX_HIGHEST,
  COLOR_INDEX_LOWEST,
  COLOR_SEGMENTS,
  LAST_COLOR_SEGMENT,
} from "../../../../skyfield.constants";

/**
 * Tells the color a star is drawn in.
 */
@Injectable()
export class SkyfieldColorsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Maps a B−V color index, rounded to a tenth, onto the blackbody ramp as a hexadecimal color.
   */
  public colorFromIndex(colorIndex: number): string {
    const clamped = Math.min(
      COLOR_INDEX_HIGHEST,
      Math.max(COLOR_INDEX_LOWEST, Math.round(colorIndex * 10) / 10),
    );
    const segment =
      COLOR_SEGMENTS.slice(0, -1).find(
        (candidate) => clamped <= candidate.to,
      ) ?? LAST_COLOR_SEGMENT;
    const fraction = (clamped - segment.from) / (segment.to - segment.from);
    const [fromRed, fromGreen, fromBlue] = segment.fromColor;
    const [toRed, toGreen, toBlue] = segment.toColor;
    const channels = [
      fromRed + (toRed - fromRed) * fraction,
      fromGreen + (toGreen - fromGreen) * fraction,
      fromBlue + (toBlue - fromBlue) * fraction,
    ];

    return `#${channels
      .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
      .join("")}`;
  }
}
