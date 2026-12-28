import type { PlaceKind } from "../use-open-query/use-open-query.types";

// 🏷️ Types

/**
 * What openPlaces gives.
 */
export interface UseOpenPlacesResult {
  /**
   * The open ids once every place opens or closes some levels.
   */
  clearPlaces: (
    open: ReadonlySet<string>,
    levels: readonly number[],
    isOpen: boolean,
  ) => Set<string>;
  /**
   * Whether any place has its own choice at some levels.
   */
  findPlaces: (
    open: ReadonlySet<string>,
    levels: readonly number[],
  ) => { hasClosed: boolean; hasOpen: boolean };
  /**
   * The open ids once a group opens or closes in one place.
   */
  setOpenAt: (
    open: ReadonlySet<string>,
    placedId: string,
    isOpen: boolean,
  ) => Set<string>;
  /**
   * The open ids once whole places open or close.
   */
  setPlaces: (
    open: ReadonlySet<string>,
    places: readonly string[],
    options: Readonly<{ isFilling?: boolean | undefined; isOpen: boolean }>,
  ) => Set<string>;
  /**
   * The place of an hour-grid block, by its first event.
   */
  toBlockPlace: (
    members: readonly { readonly id: string }[] | undefined,
  ) => string;
  /**
   * The name of a place whose groups open on their own.
   */
  toPlace: (kind: PlaceKind, name: string) => string;
}
