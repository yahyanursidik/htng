import { mkdirSync, writeFileSync } from "node:fs";

export const audit = process.env.AUDIT_FEEDBACK === "1";
export const wordShots = process.env.WORD_SHOTS === "1";
export const plainShots = audit && process.env.PLAIN_SHOTS === "1";
export const askShots = audit && process.env.ASK_SHOTS === "1";
export const detectiveShots = audit && process.env.DETECTIVE_SHOTS === "1";
export const pairShots = audit && process.env.PAIR_SHOTS === "1";

/** @param {string[]} rows */
export function writeFeedbackReport(rows, topic = "umpan-balik") {
  if (!audit) return;
  const dir = "docs/audit-sd/" + topic;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "/uji-" + topic + ".csv", rows.join("\n") + "\n");
}
