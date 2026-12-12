import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { ResumableLinesService } from "../../../../../../../resumable-lines/resumable-lines.service";
import { openLinesFile } from "../../../../../../../resumable-lines/resumable-lines.utilities";
import { AssayCandidatesService } from "../../assay-candidates.service";

import {
  attestCandidatesInputSchema,
  CHECKPOINT_PREFIX,
  EMPTY_LOAD_SUMMARY,
  EMPTY_SUMMARY,
  FINDINGS_SQL,
  languageSchema,
  SURVEY_LANGUAGE_SQL,
  UPSERT_FREQUENCIES_SQL,
} from "./attest-candidates.constants";
import {
  addLoadSummaries,
  parseFrequencyLine,
  tally,
  toVerdict,
} from "./attest-candidates.utilities";

import type {
  AttestationFinding,
  AttestCandidatesInput,
  AttestCandidatesSummary,
  LoadFrequenciesFileInput,
  LoadFrequenciesInput,
  LoadFrequenciesSummary,
} from "./attest-candidates.types";
import type { EntityManager } from "typeorm";

/**
 * Assays whether a survey's candidates are already words, against the attested
 * lexicon and a frequency corpus the user loads, ignoring case. A candidate
 * either source attests fails and is kept with that source; a rerun assays only
 * the pending ones. It calls no model and no network.
 */
@Injectable()
export class AttestCandidatesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly assayCandidates: AssayCandidatesService,
    private readonly dataSource: DataSource,
    private readonly resumableLines: ResumableLinesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Upserts one corpus batch in the transaction that moves the checkpoint, then reports it. */
  private async commitFrequencies(
    language: string,
    lines: string[],
    manager: EntityManager,
  ): Promise<LoadFrequenciesSummary> {
    const rows = new Map<string, number>();
    let malformed = 0;

    for (const line of lines) {
      const parsed = parseFrequencyLine(line);

      if (parsed.kind === "row") {
        rows.set(parsed.word, parsed.occurrences);
      } else if (parsed.kind === "malformed") {
        malformed += 1;
      }
    }

    if (rows.size > 0) {
      await manager.query(UPSERT_FREQUENCIES_SQL, [
        language,
        [...rows.keys()],
        [...rows.values()],
      ]);
    }

    return {
      ...EMPTY_LOAD_SUMMARY,
      linesRead: lines.length,
      malformed,
      rowsWritten: rows.size,
    };
  }

  // 🌎 Public Methods

  /** Assays every pending candidate of the survey in batches, recording each verdict. */
  async attestCandidates(
    input: AttestCandidatesInput,
  ): Promise<AttestCandidatesSummary> {
    const { batchSize, minimumOccurrences, surveyId } =
      attestCandidatesInputSchema.parse(input);
    const [survey] = await this.dataSource.query<{ language: string }[]>(
      SURVEY_LANGUAGE_SQL,
      [surveyId],
    );

    if (survey === undefined) {
      throw new Error(`The survey ${surveyId} does not exist.`);
    }

    const findNext = async (): Promise<AttestationFinding[]> =>
      this.dataSource.query<AttestationFinding[]>(FINDINGS_SQL, [
        surveyId,
        batchSize,
        survey.language,
        minimumOccurrences,
      ]);
    let summary: AttestCandidatesSummary = EMPTY_SUMMARY;
    let findings = await findNext();

    while (findings.length > 0) {
      await this.assayCandidates.recordVerdicts({
        assay: "attestation",
        verdicts: findings.map((finding) => toVerdict(finding)),
      });
      summary = tally(summary, findings);
      findings = await findNext();
    }

    return summary;
  }

  /** Reads corpus `stream` after the committed lines, skipping blank and malformed ones. */
  async loadFrequencies({
    batchSize,
    identity,
    language,
    stream,
  }: LoadFrequenciesInput): Promise<LoadFrequenciesSummary> {
    const corpusLanguage = languageSchema.parse(language);
    const { batches, resumedFrom } = await this.resumableLines.read({
      batchSize,
      checkpoint: `${CHECKPOINT_PREFIX}${corpusLanguage}:${identity}`,
      commit: async (lines, manager) =>
        this.commitFrequencies(corpusLanguage, lines, manager),
      stream,
    });

    return batches.reduce((total, batch) => addLoadSummaries(total, batch), {
      ...EMPTY_LOAD_SUMMARY,
      resumedFrom,
    });
  }

  /** Loads a local corpus file, named by its file name and size so another file starts afresh. */
  async loadFrequenciesFile({
    language,
    path,
  }: LoadFrequenciesFileInput): Promise<LoadFrequenciesSummary> {
    const { identity, stream } = await openLinesFile(path);

    return this.loadFrequencies({ identity, language, stream });
  }
}
