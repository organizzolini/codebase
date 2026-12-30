// 🏷️ Types

/** The Sun crossing one of the depression angles that bound twilight. */
export interface TwilightBoundary {
  /** How far below the horizon the Sun is. */
  degrees: number;
  kind: "dawn" | "dusk";
  name: string;
  symbol: string;
}

/** A span between two twilight boundaries. */
export interface TwilightSpan {
  description: string;
  /** The boundary that starts it. */
  from: string;
  symbol: string;
  tag: string;
  /** The boundary that ends it. */
  to: string;
}
