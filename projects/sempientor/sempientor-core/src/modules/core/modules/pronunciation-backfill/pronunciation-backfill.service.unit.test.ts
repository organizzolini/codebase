import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ResumableLinesService } from "../../../resumable-lines/resumable-lines.service";

import { EMPTY_BACKFILL_SUMMARY } from "./pronunciation-backfill.constants";
import { PronunciationBackfillService } from "./pronunciation-backfill.service";

describe(PronunciationBackfillService, () => {
  let service: PronunciationBackfillService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PronunciationBackfillService,
      {
        mocks: [ResumableLinesService],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PronunciationBackfillService,
      {
        mocks: [ResumableLinesService],
      },
    );

    expect(instance).toBeInstanceOf(PronunciationBackfillService);
  });

  describe("pronunciation backfill utilities", () => {
    describe("arpabetToIpa", () => {
      it.each([
        ["K AE1 T", "/ˈkæt/"],
        ["W ER1 D", "/ˈwɝd/"],
        ["AA0 B AA1 R IY0", "/ɑˈbɑ.ɹi/"],
        ["AE2 B AH0 L IH1 SH AH0 N", "/ˌæ.bəˈlɪ.ʃən/"],
        ["AH0 B AE1 N D AH0 N", "/əˈbæn.dən/"],
        ["R AE1 P T ER0", "/ˈɹæp.tɚ/"],
        ["S IH1 NG ER0", "/ˈsɪŋ.ɚ/"],
        ["K AH0 M P Y UW1 T ER0", "/kəmˈpju.tɚ/"],
        ["AH0 S P L AE1 SH", "/əˈsplæʃ/"],
        ["S T R EH1 NG K TH S", "/ˈstɹɛŋkθs/"],
        ["CH AO1 JH ZH DH", "/ˈtʃɔdʒʒð/"],
        ["HH M", "/hm/"],
      ])("converts %s to %s", (phones, ipa) => {
        expect(service.arpabetToIpa(phones.split(" "))).toBe(ipa);
      });
    });

    describe("an unknown phone", () => {
      it("has no sound but still carries its stress mark", () => {
        expect(service.arpabetToIpa(["K", "ZZ1", "T"])).toBe("/ˈkt/");
      });
    });

    describe("parseDictionaryLine", () => {
      it("reads the lowercase layout and lowercases an alternate's word", () => {
        expect(
          service.parseDictionaryLine("august(2) AO1 G AH0 S T"),
        ).toStrictEqual({
          entry: { ipa: "/ˈɔ.ɡəst/", key: "august" },
          kind: "entry",
        });
      });

      it("reads the two-space uppercase layout", () => {
        expect(
          service.parseDictionaryLine("WINTER  W IH1 N T ER0"),
        ).toStrictEqual({
          entry: { ipa: "/ˈwɪn.tɚ/", key: "winter" },
          kind: "entry",
        });
      });

      it.each(["", "   ", ";;; a note", ";;;"])(
        "treats %j as blank",
        (line) => {
          expect(service.parseDictionaryLine(line)).toStrictEqual({
            kind: "blank",
          });
        },
      );

      it.each([
        "winter",
        "winter W IH1 N T ER",
        "winter W IH1 N T XX0",
        "winter(x) W IH1",
        "(winter W IH1",
      ])("counts %j as malformed", (line) => {
        expect(service.parseDictionaryLine(line)).toStrictEqual({
          kind: "malformed",
        });
      });
    });

    describe("addBackfillSummaries", () => {
      it("adds the counts and keeps the first resume point", () => {
        const total = service.addBackfillSummaries(
          { ...EMPTY_BACKFILL_SUMMARY, entriesRead: 1, resumedFrom: 7 },
          {
            ...EMPTY_BACKFILL_SUMMARY,
            entriesRead: 2,
            resumedFrom: 9,
            unmatched: 1,
          },
        );

        expect(total).toStrictEqual({
          ...EMPTY_BACKFILL_SUMMARY,
          entriesRead: 3,
          resumedFrom: 7,
          unmatched: 1,
        });
      });
    });
  });
});
