import { useEffect, useMemo } from "react";

import { resolveSkyfieldIconFiles } from "../../../../../use-skyfield-camera/skyfield-symbols.utilities";
import { SKYFIELD_BODY_EMOJIS } from "../../../../../use-skyfield-camera/use-skyfield-camera.constants";
import { readTintedIcon } from "../use-skyfield-marks/skyfield-mark.utilities";

import type { SkyfieldScene } from "../../use-skyfield-paint.types";
import type { UseSkyfieldBodiesResult } from "./use-skyfield-bodies.types";

// 🧩 Hook

/** Asks for the bodies' glyph icons as they arrive, ahead of the first frame. */
export function useSkyfieldBodies({
  bodies,
  symbols,
}: Readonly<
  Pick<SkyfieldScene, "bodies" | "symbols">
>): UseSkyfieldBodiesResult {
  // 🪝 Hooks
  // A string, so a body that only moved leaves it, and the effect, alone.
  const wanted =
    symbols === "glyphs"
      ? bodies.map(({ color, slug }) => `${slug}:${color}`).join(",")
      : "";
  const icons = useMemo(
    () =>
      wanted.split(",").flatMap((entry) => {
        const [slug = "", color = ""] = entry.split(":");

        return resolveSkyfieldIconFiles(SKYFIELD_BODY_EMOJIS[slug] ?? "").map(
          ({ url }) => ({ color, url }),
        );
      }),
    [wanted],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    for (const { color, url } of icons) {
      readTintedIcon(url, color, 13 * globalThis.devicePixelRatio);
    }
  }, [icons]);

  // 🎁 Result
  return { requested: icons.length };
}
