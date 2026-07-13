const assert = require("node:assert/strict");
const test = require("node:test");
const { advancePuzzle, displayThemes, preparePuzzle } =
  require("../../.test-dist/chess/domain/puzzle.js");

const multiMove = {
  id: "line",
  fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  solutionUci: ["e2e4", "e7e5", "g1f3", "b8c6"],
  rating: 1200,
  themes: ["opening", "140"],
};
test("applies the Lichess setup move before asking the solver", () => {
  const prepared = preparePuzzle(multiMove);
  assert.equal(prepared.ok, true);
  if (!prepared.ok) return;
  assert.equal(prepared.solverColor, "black");
  assert.equal(prepared.progress.nextUserIndex, 1);
  assert.match(prepared.startFen, / b /);
});
test("advances a multi-move line with an automatic opponent reply", () => {
  const first = advancePuzzle(multiMove, { status: "ready", nextUserIndex: 1 }, "e7e5");
  assert.equal(first.progress.status, "ready");
  assert.equal(first.progress.nextUserIndex, 3);
  assert.equal(first.autoReply, "g1f3");
  const solved = advancePuzzle(multiMove, first.progress, "b8c6");
  assert.equal(solved.progress.status, "solved");
  assert.equal(solved.autoReply, null);
});
test("rejects wrong solver moves and malformed lines", () => {
  const wrong = advancePuzzle(multiMove, { status: "ready", nextUserIndex: 1 }, "c7c5");
  assert.equal(wrong.progress.status, "incorrect");
  assert.equal(preparePuzzle({ ...multiMove, solutionUci: ["e2e4", "e7e5", "g1f3"] }).ok, false);
});
test("hides corrupted numeric theme labels", () => {
  assert.deepEqual(displayThemes(["backRankMate", "140", null]), ["back rank mate"]);
});
