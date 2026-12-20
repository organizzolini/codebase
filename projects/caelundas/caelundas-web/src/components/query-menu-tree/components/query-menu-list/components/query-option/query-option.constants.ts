// 🔐 Private Constants

// 🔑 Public Constants

/** Matches what an option's input draws. */
export const INPUT_SLOT = '[data-slot="query-option-input"]';

/** Attributes applied to an active view link regardless of page key. */
export const ACTIVE_LINK_PROPERTIES = {
  "aria-current": "page",
  "data-status": "active",
} as const;

/** Empty attributes applied to an inactive view link. */
export const INACTIVE_LINK_PROPERTIES = {} as const;

/** Classes shared by plain and linked menu rows. */
export const ROW_CLASS_NAME =
  "hover:bg-accent data-[highlighted=true]:bg-accent flex min-h-11 cursor-default items-center gap-2 rounded-sm px-2 py-1 text-sm select-none data-[disabled=true]:opacity-50";
