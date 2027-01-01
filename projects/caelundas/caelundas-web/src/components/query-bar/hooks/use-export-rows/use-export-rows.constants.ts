import type { ExportFormat } from "./hooks/use-events-export/hooks/use-event-files/use-event-files.types";
import type { ExportProgress } from "./use-export-rows.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the row says while nothing is being read. */
export const EXPORT_NOTES: Readonly<
  Record<Exclude<ExportProgress["kind"], "running">, string>
> = {
  empty: "There are no events to export.",
  failed: "The export failed. Try again.",
  idle: "Save the dates and filters shown as a ZIP.",
};

/** The formats offered, in order. */
export const EXPORT_OPTIONS: readonly Readonly<{
  label: string;
  value: ExportFormat;
}>[] = [
  { label: "ICS", value: "ics" },
  { label: "CSV", value: "csv" },
  { label: "JSON", value: "json" },
];
