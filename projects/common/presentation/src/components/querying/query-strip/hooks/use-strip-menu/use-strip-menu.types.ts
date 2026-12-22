import type { Dispatch, SetStateAction } from "react";

// 🏷️ Types

/** Which of a strip's menus is open, and how it changes. */
export interface StripMenuState {
  openId: string | undefined;
  setOpenId: Dispatch<SetStateAction<string | undefined>>;
}

/** Whether one menu is open, and how it opens and closes. */
export interface UseStripMenuResult {
  onOpenChange: (open: boolean) => void;
  open: boolean;
}
