// 🏷️ Types

/** The elevation and horizon clearance windows around one minute for one body. */
export interface DailyCycleWindows {
  clearance: MinuteWindow;
  elevation: MinuteWindow;
}

/** Three consecutive minutes of a quantity: the one before, the minute itself, the one after. */
interface MinuteWindow {
  current: number;
  next: number;
  previous: number;
}
