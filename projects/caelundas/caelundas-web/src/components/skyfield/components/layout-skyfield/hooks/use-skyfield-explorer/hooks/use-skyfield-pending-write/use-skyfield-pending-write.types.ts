import type { SkyfieldCameraPose } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
  WriteSkyfieldViewPosition,
} from "../../use-skyfield-explorer.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** The gesture in progress and how to write where it ends. */
export interface UseSkyfieldPendingWriteResult {
  /**
   * Drops the waiting write.
   */
  cancelPendingWrite: (state: SkyfieldExplorerState) => void;
  /** The gesture in progress. */
  stateReference: ReferenceObject<SkyfieldExplorerState>;
  /**
   * The camera pose showing a position.
   */
  toCameraPose: (
    position: Readonly<SkyfieldViewPosition>,
  ) => SkyfieldCameraPose;
  /**
   * Writes what a gesture previewed now.
   */
  writePending: (
    state: SkyfieldExplorerState,
    writeViewPosition: WriteSkyfieldViewPosition,
  ) => void;
  writeViewPosition: WriteSkyfieldViewPosition;
}
