// 🏷️ Types

/**
 * What the width reload watches.
 */
export interface UseWidthReloadProperties {
  /**
   * Whether the link names its layout.
   */
  isLayoutNamed: boolean;
  /**
   * Whether the viewport is tablet-wide now.
   */
  isWide: boolean;
}

/**
 * What useWidthReload returns.
 */
export interface UseWidthReloadResult {
  /** Always absent: the hook only acts, so it has nothing to read. */
  nothing?: never;
}
