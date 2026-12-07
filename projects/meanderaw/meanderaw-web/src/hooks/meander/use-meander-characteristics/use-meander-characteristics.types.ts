import type {
  GalleryCharacteristic,
  GalleryMeander,
} from "../../../components/gallery/meander-gallery/meanders-api.types";
import type { CharacteristicPill } from "../../../components/meander/meander-characteristics/meander-characteristics.types";

// 🏷️ Types

/**
 * Lists a meander's characteristics and splits the pills.
 */
export interface UseMeanderCharacteristicsResult {
  /**
   * Lists what a meander holds, active characteristics first, each part by name.
   */
  listCharacteristics: (
    held: GalleryMeander["characteristics"],
    catalog: readonly GalleryCharacteristic[],
    activeKeys?: readonly string[],
  ) => CharacteristicPill[];
  /**
   * Splits pills into those shown, every active one.
   */
  splitPills: (
    pills: readonly CharacteristicPill[],
    activeKeys: readonly string[],
  ) => { hidden: CharacteristicPill[]; shown: CharacteristicPill[] };
  // TODO: Declare what the hook returns.
}
