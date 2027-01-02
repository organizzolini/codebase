import { Compass } from "lucide-react";
import { createElement } from "react";

import { useSkyfieldTargetLinks } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import { SKYFIELD_PROJECTION_FAMILIES } from "../../../../../../../skyfield/hooks/use-skyfield/projection-tables.constants";
import { DEFAULT_OPTIONS } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import { SKYFIELD_PROJECTIONS } from "../../../../../use-layout-parameters/layout-names.constants";
import { SKY_DESCRIPTIONS } from "../../../../use-sky-rows.constants";

import type {
  UseDisplayProjectionParameters,
  UseDisplayProjectionResult,
} from "./use-display-projection.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the projections as Settings menu rows, with a polar one's pole, and writes a pick to the link.
 */
export function useDisplayProjection(
  parameters: Readonly<UseDisplayProjectionParameters>,
): UseDisplayProjectionResult {
  const { change, settings } = parameters;
  const { pole, projection } = settings;

  // 🪝 Hooks
  const { toProjectionSearch } = useSkyfieldTargetLinks();

  // 🏗 Setup
  const items: QueryMenuNode[] = SKYFIELD_PROJECTIONS.map(
    ({ formalName, label, name, note, shape }) => ({
      header: shape,
      keywords: [formalName],
      label,
      note,
      radio: true,
      value: `projection:${name}`,
    }),
  );

  const poles: QueryMenuNode[] = [];

  if (SKYFIELD_PROJECTION_FAMILIES[projection] === "polar") {
    poles.push({
      children: [
        {
          label: "North",
          note: SKY_DESCRIPTIONS["pole:north"],
          radio: true,
          value: "pole:north",
        },
        {
          label: "South",
          note: SKY_DESCRIPTIONS["pole:south"],
          radio: true,
          value: "pole:south",
        },
      ],
      icon: createElement(Compass, { "aria-hidden": "true" }),
      label: "Pole",
      note: SKY_DESCRIPTIONS["branch:pole"],
      value: "branch:pole",
    });
  }

  // 💪 Handlers
  const onPick = (leaf: string): boolean => {
    const picked = SKYFIELD_PROJECTIONS.find(
      ({ name }) => leaf === `projection:${name}`,
    );

    if (picked !== undefined) {
      change(toProjectionSearch(projection, picked.name));

      return true;
    }

    if (leaf !== "pole:north" && leaf !== "pole:south") return false;

    const next = leaf === "pole:north" ? "north" : "south";

    change({
      "skyfield.pole": next === DEFAULT_OPTIONS.pole ? undefined : next,
    });

    return true;
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    items,
    onPick,
    picked: [`projection:${projection}`, `pole:${pole}`],
    pole: poles,
  };
}
