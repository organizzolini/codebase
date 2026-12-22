import type {
  SkyfieldExplorerState,
  WriteSkyfieldViewPosition,
} from "../../use-skyfield-explorer.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** The gesture in progress and how to write where it ends. */
export interface UseSkyfieldPendingWriteResult {
  /** The gesture in progress. */
  stateReference: ReferenceObject<SkyfieldExplorerState>;
  writeViewPosition: WriteSkyfieldViewPosition;
}
