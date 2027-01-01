import { ALL_DAY_GUTTER_CLASS_NAME } from "../../../calendar-all-day/calendar-all-day.constants";
import {
  HOURS_ATTRIBUTE,
  NO_BAR_CLASS_NAME,
  SIDEWAYS_ATTRIBUTE,
  UPWARD_ATTRIBUTE,
} from "../../calendar-hour-grid.constants";

// 🔐 Private Constants

const SCROLLER_CLASS_NAME =
  "min-w-0 flex-1 overflow-x-auto overscroll-x-contain";

// 🔑 Public Constants

/** How a row above the hours is drawn: it scrolls sideways alone. */
export const HEADING_ROW = {
  cells: "h-full",
  gutter: { className: ALL_DAY_GUTTER_CLASS_NAME },
  scroller: {
    className: `${SCROLLER_CLASS_NAME} overflow-y-hidden ${NO_BAR_CLASS_NAME}`,
    [SIDEWAYS_ATTRIBUTE]: "",
  },
} as const;

/** How the hours are drawn: scrolling both ways, their labels ending lower. */
export const HOURS_ROW = {
  cells: "",
  gutter: {
    className: `shrink-0 overflow-y-auto pb-6 ${NO_BAR_CLASS_NAME}`,
    [UPWARD_ATTRIBUTE]: "",
  },
  scroller: {
    className: `${SCROLLER_CLASS_NAME} overflow-y-auto`,
    [HOURS_ATTRIBUTE]: "",
    [SIDEWAYS_ATTRIBUTE]: "",
    [UPWARD_ATTRIBUTE]: "",
  },
} as const;
