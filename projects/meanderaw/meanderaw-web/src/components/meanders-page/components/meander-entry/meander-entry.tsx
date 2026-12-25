import { nameOf, TableCell } from "@codebase/presentation";

import { useMeanderDrawing } from "./hooks/use-meander-drawing/use-meander-drawing";

import type { MeanderRow } from "../../meanders-page.types";
import type { QueryAttribute } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the MeanderEntry component.
 */
export interface MeanderEntryProperties {
  /** The fields a slug and its values are named by. */
  attributes: readonly QueryAttribute[];
  className?: string;
  layout: "list" | "table";
  meander: MeanderRow;
  repeats: number;
  /** The fields shown, in order. */
  selected: readonly string[];
}

// 🧩 Component

/**
 * Renders a meander as a table row's cells, or as a card: its drawing, code and fields.
 */
export function MeanderEntry(
  properties: Readonly<MeanderEntryProperties>,
): ReactNode {
  const { attributes, className, layout, meander, repeats, selected } =
    properties;

  // 🪝 Hooks
  const { height, source, width } = useMeanderDrawing(meander, repeats);

  // 🏗 Setup
  const code = `${meander.code}r${String(repeats)}`;
  const fields = selected.map((slug) => {
    const field = attributes.find((attribute) => attribute.slug === slug);
    const values =
      meander.attributes?.find((held) => held.slug === slug)?.values ?? [];

    return {
      name: nameOf(attributes, slug),
      slug,
      value:
        values
          .map((value) => nameOf(field?.discrete?.options ?? [], value))
          .join(", ") || "—",
    };
  });
  const drawing = (
    <img
      alt={`Drawing of meander ${meander.code}`}
      className={
        layout === "list"
          ? "mx-auto h-auto max-h-56 max-w-full object-contain"
          : "h-auto max-h-16 max-w-64 object-contain"
      }
      decoding="async"
      height={height}
      loading="lazy"
      src={source}
      width={width}
    />
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <>
        <th
          className="p-2 text-left font-mono text-xs"
          scope="row"
        >
          {/* A width of its own, or a narrow screen breaks a code letter by letter. */}
          <span className="block w-40 break-all select-all sm:w-64">
            {code}
          </span>
        </th>
        <TableCell>
          <div className="w-fit rounded-md bg-(--drawing-panel) p-2">
            {drawing}
          </div>
        </TableCell>
        {fields.map((field) => (
          <TableCell
            key={field.slug}
            className="tabular-nums"
          >
            {field.value}
          </TableCell>
        ))}
      </>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="meander-entry"
    >
      <article className="flex h-full flex-col gap-3 rounded-(--radius-card) border border-(--line) bg-(--surface-raised) p-3">
        <div className="flex grow items-center rounded-md border border-(--line) bg-(--drawing-panel) p-4">
          {drawing}
        </div>
        <p className="font-mono text-xs break-all select-all">{code}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          {fields.map((field) => (
            <div
              key={field.slug}
              className="contents"
            >
              <dt className="text-muted-foreground">{field.name}</dt>
              <dd className="tabular-nums">{field.value}</dd>
            </div>
          ))}
        </dl>
      </article>
    </div>
  );
}
