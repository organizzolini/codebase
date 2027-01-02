import type { NotificationMoment } from "../../notifications.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Each moment's events of `filtering`: an instant's one, or a span's edge. */
export const MOMENT_SQL: Readonly<Record<NotificationMoment, string>> = {
  end: `select e.id, e.name, 'end' as moment, e."end" as instant from filtering e where e.start < e."end"`,
  happen: `select e.id, e.name, 'happen' as moment, e.start as instant from filtering e where e.start = e."end"`,
  start: `select e.id, e.name, 'start' as moment, e.start as instant from filtering e where e.start < e."end"`,
};

/** The zone notifications tell days and times in, that of every event. */
export const NOTIFICATION_ZONE = "America/New_York";

/** The days an estimate of how many notifications to expect looks ahead. */
export const ESTIMATE_DAYS = 30;

/** The most notifications expected in those days: about twenty a day. */
export const MAXIMUM_ESTIMATE = 600;
