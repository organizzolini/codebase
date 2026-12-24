import type {
  SkyfieldConstellationEntity,
  SkyfieldEntity,
} from "../../skyfield.entities";
import type { SkyfieldSkyEntity } from "../skyfield-sky/skyfield-sky.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** What every sky is built from, already in the shape it is served in. */
export interface SkyfieldCatalog extends Pick<
  GraphQLData<SkyfieldEntity>,
  "namedStars"
> {
  boundaries: GraphQLData<SkyfieldSkyEntity>["constellationBoundaries"];
  constellations: GraphQLData<SkyfieldConstellationEntity>[];
  segments: GraphQLData<SkyfieldSkyEntity>["constellationSegments"];
  /** Brightest first. */
  stars: GraphQLData<SkyfieldSkyEntity>["stars"];
}
