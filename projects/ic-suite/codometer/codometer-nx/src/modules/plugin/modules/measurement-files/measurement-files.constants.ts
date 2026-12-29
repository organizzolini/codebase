import type { MeasurementFiles } from "./measurement-files.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Assumes both written files, so the run says what is wrong. */
export const UNREADABLE_FILES: Omit<MeasurementFiles, "projectRoot"> = {
  isRestorable: false,
  isTracked: false,
  json: { output: undefined },
  markdown: { output: undefined },
  sources: [],
  weighed: [],
};
