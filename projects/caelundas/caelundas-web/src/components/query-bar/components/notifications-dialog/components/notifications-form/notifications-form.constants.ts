import type { NotificationMoment } from "../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/** An event's moments to be notified of, in order. */
export const NOTIFICATION_MOMENTS: readonly {
  label: string;
  moment: NotificationMoment;
}[] = [
  { label: "Happens, if it has no length", moment: "HAPPEN" },
  { label: "Starts", moment: "START" },
  { label: "Ends", moment: "END" },
];
