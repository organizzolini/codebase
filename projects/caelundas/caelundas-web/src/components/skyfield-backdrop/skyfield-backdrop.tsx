import type { ReactNode, RefObject as ReferenceObject } from "react";

// 🔖 Type

/**
 * What the backdrop draws, and how it is placed.
 */
export interface SkyfieldBackdropProperties {
  className?: string;
  /**
   * Optional ref to the inner SVG wrapper, for smooth camera animation.
   */
  contentRef?: ReferenceObject<HTMLDivElement | null> | undefined;
  /**
   * How opaque the sky is drawn, from 0 to 1; opaque without it.
   */
  opacity?: number | undefined;
  /**
   * The sky's SVG markup, from `useSkyfield`; nothing is drawn without it.
   */
  sky?: string | undefined;
}

// 🧩 Component

/**
 * Renders the skyfield behind the page, hidden from assistive technology.
 */
export function SkyfieldBackdrop(
  properties: Readonly<SkyfieldBackdropProperties>,
): ReactNode {
  const { className, contentRef: contentReference, opacity, sky } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skyfield-backdrop"
      style={opacity === undefined ? undefined : { opacity }}
    >
      <div
        ref={contentReference}
        className="size-full"
        // The markup is the generator's own, built from numbers and the
        // bundled catalog.
        dangerouslySetInnerHTML={{ __html: sky ?? "" }}
      />
    </div>
  );
}
