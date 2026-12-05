/**
 * What a migration's or a move's preview found, in the preview page's words (UI2-D3): values
 * converted, records that change type, items removed, items to fix first. One source of the words
 * serves the sentence of a finished migration and the chips of a change set's banner.
 */

import { counted } from "@/lib/count";
import type { MigrationCounts as Counts } from "@/types";

/** The counts with their nouns: "6 values", "2 records", "1 item", "3 items must". */
export function countPhrases(counts: Counts) {
  return {
    converted: counted(counts.conversion, "value", "values"),
    retyped: counted(counts.reclassified, "record", "records"),
    removed: counted(counts.loss, "item", "items"),
    refused: counted(counts.refused, "item must", "items must"),
  };
}

/** "6 values converted, 2 records changed type, 1 item removed", for a migration that has run. */
export function MigrationCountsSentence({ counts }: { counts: Counts }) {
  const phrases = countPhrases(counts);
  return (
    <>
      {phrases.converted} converted, {phrases.retyped} changed type, {phrases.removed} removed.
    </>
  );
}

/** The same findings as chips of a preview that waits: what changes in amber, nothing in green, items to fix in red. */
export function MigrationCountChips({ counts }: { counts: Counts }) {
  const phrases = countPhrases(counts);
  const chips: { key: string; tone: "changes" | "clear" | "refused"; text: string }[] = [
    {
      key: "converted",
      tone: counts.conversion ? "changes" : "clear",
      text: counts.conversion ? `${phrases.converted} converted` : "nothing converted",
    },
    {
      key: "retyped",
      tone: counts.reclassified ? "changes" : "clear",
      text: counts.reclassified ? `${phrases.retyped} change type` : "no record changes type",
    },
    {
      key: "removed",
      tone: counts.loss ? "changes" : "clear",
      text: counts.loss ? `${phrases.removed} removed` : "nothing removed",
    },
    {
      key: "refused",
      tone: counts.refused ? "refused" : "clear",
      text: counts.refused ? `${phrases.refused} be fixed first` : "nothing to fix first",
    },
  ];
  return (
    <ul className="migration-chips" aria-label="What the preview found">
      {chips.map((chip) => (
        <li key={chip.key} className={`migration-chip ${chip.tone}`}>
          {chip.text}
        </li>
      ))}
    </ul>
  );
}
