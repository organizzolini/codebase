// 🏷️ Types

/**
 * Wraps a function so it runs once calls stop.
 */
export interface UseDebounceResult {
  /** Wraps a function so it runs once calls stop, with a cancel. */
  debounce: <TArgument>(
    action: (argument: TArgument) => void,
    delayMilliseconds: number,
  ) => { cancel: () => void } & ((argument: TArgument) => void);
  // TODO: Declare what the hook returns.
}
