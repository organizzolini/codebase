import { useState } from "react";

import { Frame, FramePanel } from "@codebase/presentation";

import { FormsTable } from "../forms-table/forms-table";
import { FLUSH_PANEL, FORMS_FRAME } from "../forms-table/forms-table.constants";

import { AxisTabs } from "./components/axis-tabs/axis-tabs";
import { NonFiniteForms } from "./components/non-finite-forms/non-finite-forms";
import { useVerbForms } from "./hooks/use-verb-forms/use-verb-forms";
import {
  NON_FINITE_TAB,
  NUMBER_AXES,
  PERSON_AXES,
} from "./verb-forms.constants";

import type { Selection, VerbFormRow } from "./verb-forms.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties VerbForms accepts.
 */
export interface VerbFormsProperties {
  className?: string;
  rows: VerbFormRow[];
}

// 🧩 Component

/**
 * Verb conjugation: tabs for voice, mood, and tense over a table of words by person and number, plus a tab for non-person forms.
 */
export function VerbForms(
  properties: Readonly<VerbFormsProperties>,
): ReactNode {
  const { className, rows } = properties;

  // 🪝 Hooks
  const { narrow } = useVerbForms();

  const [selection, setSelection] = useState<Selection>({
    mood: "indicative",
    tense: "present",
    voice: "active",
  });

  // 🏗 Setup
  const { mood, moods, tense, tenseRows, tenses, voice, voices } = narrow(
    rows,
    selection,
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="verb-forms"
    >
      <Frame
        className={FORMS_FRAME}
        spacing="xs"
        variant="ghost"
        dense
        stacked
      >
        <FramePanel className={FLUSH_PANEL}>
          <AxisTabs
            onChange={(next) => {
              setSelection({ ...selection, voice: next });
            }}
            options={voices}
            value={voice}
          />
          {voice !== NON_FINITE_TAB && (
            <>
              <AxisTabs
                onChange={(next) => {
                  setSelection({ ...selection, mood: next });
                }}
                options={moods}
                value={mood}
              />
              <AxisTabs
                onChange={(next) => {
                  setSelection({ ...selection, tense: next });
                }}
                options={tenses}
                value={tense}
              />
            </>
          )}
        </FramePanel>
        <FramePanel className={FLUSH_PANEL}>
          {voice === NON_FINITE_TAB ? (
            <NonFiniteForms rows={rows} />
          ) : (
            <FormsTable
              columns={NUMBER_AXES}
              lookup={(person, number) =>
                tenseRows
                  .filter(
                    (row) => row.person === person && row.number === number,
                  )
                  .map((row) => row.word)
              }
              rows={PERSON_AXES}
            />
          )}
        </FramePanel>
      </Frame>
    </div>
  );
}
