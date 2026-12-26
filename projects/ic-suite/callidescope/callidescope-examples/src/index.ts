import { normalizeLabel } from "../examples/resolution/plain-call/normalize-label.js";

// 📤 Exports

/** `exported` entry kind; `package.json` names this file in `exports`. */
export const normalizeExampleLabel = (label: string): string =>
  normalizeLabel(label);
