// Guard for tool.heartnote-rewrite.fabricates (QA, plan D01): the rewrite may
// only output the visitor's own words re-joined — never a word they did not
// write. Run: node --experimental-strip-types scripts/fabrication-check.mts
// (or npx tsx scripts/fabrication-check.mts). Exit 1 on any added content word.
import { readNote, EXAMPLE } from "../lib/reading.ts";

const INPUTS: string[] = [
  // QA's two failing inputs, kept verbatim so this can never come back.
  "I worked late again and came home to an empty flat",
  "加班到深夜回家，屋里没人等我",
  // The four examples the tool offers, in every language.
  ...Object.values(EXAMPLE),
  // Other inputs a visitor may write.
  "今天下雨了",
  "When I called my mother she said she had nothing to say. I hung up and cried in the kitchen",
  "残業で深夜に帰ったら、待っている人がいなかった",
  "야근하고 자정에 집에 왔는데 기다리는 사람이 없었다",
  "I am fine, really.",
  "不知道说什么",
];

const norm = (s: string) => s.replace(/[\s\p{P}\p{S}]/gu, "");
let failed = 0;
for (const input of INPUTS) {
  const r = readNote(input);
  const a = norm(input);
  const added: string[] = [];
  for (const ch of norm(r.rewrite)) if (!a.includes(ch) && !added.includes(ch)) added.push(ch);
  const ok = added.length === 0;
  if (!ok) failed += 1;
  console.log(`${ok ? "ok  " : "FAIL"} ${JSON.stringify(input)} -> ${JSON.stringify(r.rewrite)} | ${r.emotion}${ok ? "" : ` | added: ${JSON.stringify(added.join(""))}`}`);
}
if (failed) {
  console.error(`\n${failed} rewrite(s) added words the visitor did not write (D01).`);
  process.exit(1);
}
console.log(`\nall ${INPUTS.length} rewrites are extractive.`);
