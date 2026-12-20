import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I can't come in today: my immune system has filed a formal complaint, my couch has granted asylum, and my voice now only speaks in coughs.";
const MAX_CHARS = 160;

function fail(reason: string): never {
  throw new Error(`sick-excuse validation failed: ${reason}`);
}

function expect(condition: boolean, reason: string): void {
  if (!condition) fail(reason);
}

// Basic shape of the entry.
expect(LINE.length > 0, "line is empty");
expect(LINE.length <= MAX_CHARS, `length ${LINE.length} exceeds ${MAX_CHARS}`);
expect(!/[\r\n]/.test(LINE), "line contains a line break");
expect(/^[\x20-\x7E]+$/.test(LINE), "line contains non-printable or non-ASCII characters");
expect(LINE === LINE.trim(), "line has leading or trailing whitespace");
expect(!LINE.includes("  "), "line contains a double space");

const words = LINE.split(" ");
expect(words.length >= 18 && words.length <= 32, `word count ${words.length} is outside 18-32`);

// The excuse must name its three escalating witnesses.
for (const topicWord of ["immune", "couch", "asylum", "voice", "coughs"]) {
  expect(LINE.toLowerCase().includes(topicWord), `missing topic word "${topicWord}"`);
}

const bannedPhrases = ["as an ai", "delve", "furthermore", "in conclusion", "tapestry"];
for (const phrase of bannedPhrases) {
  expect(!LINE.toLowerCase().includes(phrase), `contains banned stock phrase "${phrase}"`);
}

// Exactly one sentence, closed by a single full stop.
expect(LINE.endsWith("."), "line does not end with a full stop");
expect((LINE.match(/\./g) ?? []).length === 1, "line must contain exactly one full stop");
expect(!/[!?]/.test(LINE), "line must not contain ! or ?");

// Structural checks specific to this excuse.
expect(LINE.startsWith("I can't come in today:"), "line must open with the absence declaration");
expect((LINE.match(/,/g) ?? []).length === 2, "line must contain exactly two commas");
const complaintAt = LINE.indexOf("formal complaint");
const asylumAt = LINE.indexOf("granted asylum");
const coughsAt = LINE.indexOf("speaks in coughs");
expect(complaintAt > 0 && complaintAt < asylumAt, "complaint must precede the asylum grant");
expect(asylumAt < coughsAt, "asylum grant must precede the coughing voice");
expect(LINE.includes(": my immune system"), "colon must introduce the immune system");
expect((LINE.match(/:/g) ?? []).length === 1, "line must contain exactly one colon");
expect(!LINE.includes(";"), "line must not contain a semicolon");
expect(!/https?:|www\.|@/.test(LINE), "line must not contain links or handles");
expect(LINE.includes("only speaks in coughs."), "line must close on the coughing voice");

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outputDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}

mkdirSync(outputDir, { recursive: true });
const payload = LINE + "\n";
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, payload, "utf8");

const readBack = readFileSync(entryPath);
expect(readBack.equals(Buffer.from(payload, "utf8")), "entry.txt is not byte-identical to payload");
const text = readBack.toString("utf8");
expect(text.endsWith("\n") && !text.endsWith("\n\n"), "entry.txt must end with exactly one newline");
expect(text.slice(0, -1).split("\n").length === 1, "entry.txt must contain a single line");
expect(text.slice(0, -1) === LINE, "entry.txt content does not match LINE");

process.stdout.write(payload);
