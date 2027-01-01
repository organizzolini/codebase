import type { LayoutName } from "../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * A phone's layout fills the viewport less the query bar's room.
 */
export const PHONE_LAYOUT_CLASS_NAME = "min-h-[calc(100dvh-6rem)] flex-1";

/** The layouts that scroll the page in a short window; the rest scroll by themselves. */
export const PAGE_SCROLLING_LAYOUTS: ReadonlySet<LayoutName> = new Set([
  "calendar-month",
  "calendar-year",
  "totals",
]);

/** Sizes those layouts by what they draw, so the query bar's room comes after it. */
export const PAGE_SCROLLING_CLASS_NAME =
  "[&_:is([data-slot=event-calendar],[data-testid=layout-database-metrics])]:flex-[1_0_auto]";

/**
 * Vendored calendar surfaces, set through class hooks.
 */
export const VENDORED_SURFACE_CLASS_NAMES = {
  gridCells:
    "[&_[data-slot=event-calendar-all-day-cell]]:bg-transparent [&_[data-slot=event-calendar-day-column]]:bg-transparent [&_[data-slot=event-calendar-month-cell]]:bg-transparent [&_[class~='bg-muted/25']]:bg-transparent [&_[class~='bg-muted/25']]:bg-none [&_[class~='bg-muted/40']]:bg-transparent [&_[class~='bg-primary/5']]:bg-transparent [&_[class~='bg-primary/3']]:bg-transparent",
} as const;

/**
 * Squares the clipped side of a long event's block.
 */
export const EDGE_CLASS_NAMES =
  "[&_[data-slot=event-calendar-event]:has([data-edge=start])]:rounded-b-none [&_[data-slot=event-calendar-event]:has([data-edge=end])]:rounded-t-none";

/** Clips an event's box so a sticky label pins to the grid. */
export const STICKY_CLASS_NAMES =
  "[&_[data-slot=event-calendar-event]]:overflow-clip";

/** Buttons and event pills drawn solid over the sky. */
export const OPAQUE_CLASS_NAMES = {
  buttons:
    "dark:[&_[class*='bg-input/30']]:bg-[color-mix(in_oklab,hsl(var(--input))_30%,hsl(var(--background)))] dark:[&_[class*='bg-input/50']:hover]:bg-[color-mix(in_oklab,hsl(var(--input))_50%,hsl(var(--background)))]",
  events:
    "[&_[data-slot=event-calendar-event]]:inset-ring-[color-mix(in_oklab,hsl(var(--foreground))_22%,transparent)] [&_[data-slot=event-calendar-event]]:bg-[color-mix(in_oklab,var(--ec-event-color)_15%,hsl(var(--background)))] [&_[data-slot=event-calendar-event]:hover]:bg-[color-mix(in_oklab,var(--ec-event-color)_25%,hsl(var(--background)))] [&_[data-slot=event-calendar-event][data-selected]]:bg-[color-mix(in_oklab,var(--ec-event-color)_30%,hsl(var(--background)))] dark:[&_[data-slot=event-calendar-event]]:bg-[color-mix(in_oklab,var(--ec-event-color)_20%,hsl(var(--background)))] dark:[&_[data-slot=event-calendar-event]:hover]:bg-[color-mix(in_oklab,var(--ec-event-color)_30%,hsl(var(--background)))]",
  ganttBars:
    "[&_[data-slot=gantt-bar]]:overflow-clip [&_[data-slot=gantt-bar]]:bg-[color-mix(in_oklab,var(--gantt-event-color)_20%,hsl(var(--background)))] [&_[data-slot=gantt-bar]:hover]:bg-[color-mix(in_oklab,var(--gantt-event-color)_30%,hsl(var(--background)))]",
  labels:
    "[&_[data-slot=event-calendar-more]]:bg-muted [&_[data-slot=event-calendar-more]]:border [&_[data-slot=event-calendar-more]]:rounded-md [&_[data-slot=event-calendar-more]]:px-2 [&_[data-slot=event-calendar-more]]:text-foreground [&_[data-slot=event-calendar-more]]:w-fit [&_[data-slot=event-calendar-more]]:max-w-full",
  pills:
    "[&_[data-slot=event-calendar-time-grid]>div:first-child]:bg-transparent [&_[data-slot=event-calendar-all-day-section]]:bg-transparent [&_[data-slot=event-calendar-time-gutter]]:bg-transparent [&_[data-slot=event-calendar-month-header]]:bg-transparent [&_[data-slot=event-calendar-day-header]]:border-0! [&_[data-slot=event-calendar-day-header]]:m-1 [&_[data-slot=event-calendar-day-header]]:w-fit [&_[data-slot=event-calendar-day-header]]:max-w-[calc(100%-0.5rem)] [&_[data-slot=event-calendar-day-header]]:p-0 [&_[data-slot=event-calendar-month-header]>[role=columnheader]:not([aria-hidden])]:border [&_[data-slot=event-calendar-month-header]>[role=columnheader]:not([aria-hidden])]:text-foreground [&_[data-slot=event-calendar-month-header]>[role=columnheader]:not([aria-hidden])]:m-0.5 [&_[data-slot=event-calendar-month-header]>[role=columnheader]:not([aria-hidden])]:rounded-md [&_[data-slot=event-calendar-month-header]>[role=columnheader]:not([aria-hidden])]:bg-background [&_[data-slot=event-calendar-time-gutter]_span]:bg-background [&_[data-slot=event-calendar-time-gutter]_span]:border [&_[data-slot=event-calendar-time-gutter]_span]:rounded-md [&_[data-slot=event-calendar-time-gutter]_span]:px-2 [&_[data-slot=event-calendar-time-gutter]_span]:py-0.5 [&_[data-slot=event-calendar-time-gutter]_span]:text-foreground [&_[data-slot=event-calendar-all-day-section]>div:first-child>span]:bg-background [&_[data-slot=event-calendar-all-day-section]>div:first-child>span]:border [&_[data-slot=event-calendar-all-day-section]>div:first-child>span]:rounded-md [&_[data-slot=event-calendar-all-day-section]>div:first-child>span]:px-2 [&_[data-slot=event-calendar-all-day-section]>div:first-child>span]:w-fit [&_[data-slot=event-calendar-all-day-section]>div:first-child>span]:whitespace-nowrap [&_[data-slot=event-calendar-all-day-section]>div:first-child>span]:ms-auto [&_[data-slot=event-calendar-all-day-section]>div:first-child>span]:text-foreground [&_[data-slot=gantt-axis-group-label]]:bg-background [&_[data-slot=gantt-axis-group-label]]:border [&_[data-slot=gantt-axis-group-label]]:rounded-md [&_[data-slot=gantt-axis-group-label]]:px-2 [&_[data-slot=gantt-axis-group-label]]:py-0.5 [&_[data-slot=gantt-axis-group-label]]:text-foreground [&_[data-gantt-axis]>div:nth-child(2)>div]:bg-background [&_[data-gantt-axis]>div:nth-child(2)>div]:border [&_[data-gantt-axis]>div:nth-child(2)>div]:rounded-md [&_[data-gantt-axis]>div:nth-child(2)>div]:mx-0.5 [&_[data-gantt-axis]>div:nth-child(2)>div]:my-1 [&_[data-gantt-axis]>div:nth-child(2)>div]:text-foreground",
} as const;

/** Keeps a group's block its own color once clicked, and while open. */
export const GROUP_BLOCK_CLASS_NAMES =
  "[&_[data-slot=event-calendar-event]:has([data-group-block=open]):is(:hover,[data-selected])]:bg-[color-mix(in_oklab,var(--ec-event-color)_15%,hsl(var(--background)))] [&_[data-slot=event-calendar-event]:has([data-group-block=closed])[data-selected]:not(:hover)]:bg-[color-mix(in_oklab,var(--ec-event-color)_15%,hsl(var(--background)))] dark:[&_[data-slot=event-calendar-event]:has([data-group-block=open]):is(:hover,[data-selected])]:bg-[color-mix(in_oklab,var(--ec-event-color)_20%,hsl(var(--background)))] dark:[&_[data-slot=event-calendar-event]:has([data-group-block=closed])[data-selected]:not(:hover)]:bg-[color-mix(in_oklab,var(--ec-event-color)_20%,hsl(var(--background)))]";
