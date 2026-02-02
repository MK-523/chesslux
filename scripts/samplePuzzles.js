const fs = require("fs");

const input = process.argv[2] || "src/chess/puzzles/puzzles.json";
const output = process.argv[3] || "src/chess/puzzles/puzzles.small.json";
const n = parseInt(process.argv[4] || "10000", 10);

const raw = fs.readFileSync(input, "utf8");
const arr = JSON.parse(raw);

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const sample = shuffle(arr).slice(0, Math.min(n, arr.length));
fs.writeFileSync(output, JSON.stringify(sample));
console.log(`wrote ${sample.length} puzzles -> ${output}`);
