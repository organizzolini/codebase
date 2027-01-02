import type { ExportFormat } from "./hooks/use-events-export/hooks/use-event-files/use-event-files.types";
import type { ExportProgress } from "./use-export-rows.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the row, and the format pressed, say between reads. */
export const EXPORT_NOTES: Readonly<
  Record<Exclude<ExportProgress["kind"], "running">, string>
> = {
  empty: "There are no events to export.",
  failed: "The export failed. Try again.",
  idle: "Save the dates and filters shown as a ZIP.",
};

/** The formats offered, in order, and what each is for. */
export const EXPORT_FORMATS: readonly Readonly<{
  format: ExportFormat;
  label: string;
  note: string;
}>[] = [
  { format: "ics", label: "ICS", note: "For a calendar app." },
  { format: "csv", label: "CSV", note: "For a spreadsheet." },
  { format: "json", label: "JSON", note: "For code." },
];
