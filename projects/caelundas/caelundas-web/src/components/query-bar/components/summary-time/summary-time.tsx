import { useEffect, useRef, useState } from "react";

import { Input } from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/** The daily summary's time and zone, and how to change it. */
export interface SummaryTimeProperties {
  className?: string;
  /** Told of a whole time, once it is entered. */
  onTime: (time: string) => void;
  /** The time set, as `HH:mm`. */
  time: string;
  /** The zone of that time, in words. */
  zone: string;
}

// 🧩 Component

/**
 * Renders the daily summary's time field, told of as it is left or Enter is pressed, since a browser reports each digit.
 */
export function SummaryTime(
  properties: Readonly<SummaryTimeProperties>,
): ReactNode {
  const { className, onTime, time, zone } = properties;

  // 🪝 Hooks
  const [entered, setEntered] = useState<string>();
  const save = useRef<() => void>(undefined);

  // 🏗 Setup

  // 💪 Handlers
  const commit = (): void => {
    // An unfinished time reads as empty, and gives way to the one set.
    if (entered && entered !== time) onTime(entered);

    save.current = undefined;
    setEntered(undefined);
  };

  // ♻️ Lifecycle
  useEffect(() => {
    save.current = (): void => {
      if (entered && entered !== time) onTime(entered);
    };
  }, [entered, onTime, time]);
  // A field taken away while it is being written in tells of no blur.
  useEffect(
    () => () => {
      save.current?.();
    },
    [],
  );

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="summary-time"
    >
      <Input
        aria-label="Time of the daily summary"
        className="w-auto dark:scheme-dark"
        onBlur={commit}
        onChange={({ target }) => {
          setEntered(target.value);
        }}
        onKeyDown={({ key }) => {
          if (key === "Enter") commit();
        }}
        type="time"
        value={entered ?? time}
      />
      <span className="text-muted-foreground text-xs">{zone} time</span>
    </div>
  );
}
