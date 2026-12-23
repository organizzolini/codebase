import type {
  SkyfieldConstellationBoundaryEntity,
  SkyfieldConstellationSegmentEntity,
  SkyfieldStarEntity,
} from "./skyfield-sky.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** The sky data that no query changes, built once at startup. */
export interface SkyfieldSkyCatalog {
  boundaries: GraphQLData<SkyfieldConstellationBoundaryEntity>[];
  constellations: readonly {
    designation: string;
    isZodiac: boolean;
    name: string;
  }[];
  segments: GraphQLData<SkyfieldConstellationSegmentEntity>[];
  stars: GraphQLData<SkyfieldStarEntity>[];
}
