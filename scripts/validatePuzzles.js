const { Chess } = require("chess.js");
const puzzles = require("../src/chess/puzzles/puzzles.small.json");
const UCI = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/;
const errors = [];
const ids = new Set();
for (const [index, puzzle] of puzzles.entries()) {
  const label = puzzle.id || `index ${index}`;
  if (!puzzle.id || ids.has(puzzle.id)) errors.push(`${label}: missing or duplicate id`);
  ids.add(puzzle.id);
  if (!Number.isFinite(puzzle.rating)) errors.push(`${label}: invalid rating`);
  if (!Array.isArray(puzzle.solutionUci) || puzzle.solutionUci.length < 2 || puzzle.solutionUci.length % 2) {
    errors.push(`${label}: solution must contain setup/solver pairs`);
    continue;
  }
  let chess;
  try { chess = new Chess(puzzle.fen); }
  catch { errors.push(`${label}: invalid FEN`); continue; }
  for (const [moveIndex, uci] of puzzle.solutionUci.entries()) {
    const match = UCI.exec(uci);
    if (!match) { errors.push(`${label}: invalid UCI at move ${moveIndex + 1}`); break; }
    try { chess.move({ from: match[1], to: match[2], promotion: match[3] || "q" }); }
    catch { errors.push(`${label}: illegal UCI at move ${moveIndex + 1}`); break; }
  }
}
if (errors.length) {
  console.error(errors.slice(0, 25).join("\n"));
  if (errors.length > 25) console.error(`...and ${errors.length - 25} more errors.`);
  process.exitCode = 1;
} else {
  console.log(`Validated ${puzzles.length.toLocaleString()} puzzle records and complete move lines.`);
}
