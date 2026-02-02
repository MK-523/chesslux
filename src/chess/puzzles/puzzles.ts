import puzzles from "src/chess/puzzles/puzzles.small.json";

export type Puzzle = {
  id: string;
  fen: string;
  solutionUci: string[];
  title: string;
};

export const puzzles: Puzzle[] = [
  {
    id: "p1",
    title: "Mate in 1",
    fen: "6k1/5ppp/8/8/8/5Q2/5PPP/6K1 w - - 0 1",
    solutionUci: ["f3a8"],
  },
  {
    id: "p2",
    title: "Win the queen",
    fen: "r2qkbnr/ppp2ppp/2n5/3pp3/3P4/2P2N2/PP2PPPP/RNBQKB1R w KQkq - 0 4",
    solutionUci: ["d4e5"],
  },
  {
    id: "p3",
    title: "Mate in 2 (forced line)",
    fen: "r1bq1rk1/ppp2ppp/2n5/3np3/3P4/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 7",
    solutionUci: ["c3d5", "e2b5"],
  },
];
