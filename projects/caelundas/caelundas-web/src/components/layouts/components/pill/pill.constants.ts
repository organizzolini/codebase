// 🔐 Private Constants

// 🔑 Public Constants

/** The pill a pill is drawn in, sized as an event's. */
export const DEFAULT_PILL_CLASS_NAME =
  "bg-background inline-flex h-6 w-fit max-w-full min-w-0 items-center gap-1 rounded-md border px-1.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** A pill drawn bare inside a box with its own border. */
export const BARE_PILL_CLASS_NAME =
  "inline-flex h-full w-full min-w-0 items-center gap-1 px-1.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** What a button pill adds to its class name. */
export const PILL_BUTTON_CLASS_NAME = "cursor-pointer hover:brightness-125";

/** The caret's outline, the count's in size and radius. */
export const PILL_CARET_CLASS_NAME =
  "border-foreground/22 -ms-1 inline-flex size-4.5 shrink-0 items-center justify-center rounded-[calc(var(--radius-md)-3px)] border";

/** The count's outline, 3px inside the pill each side, 3px less round. */
export const PILL_COUNT_CLASS_NAME =
  "border-foreground/22 ms-auto -me-1 shrink-0 rounded-[calc(var(--radius-md)-3px)] border px-1 tabular-nums @max-[2.5rem]:hidden";
