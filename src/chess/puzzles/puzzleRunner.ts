export type PuzzleRunState = {
  step: number;
  status: "idle" | "win" | "lose";
};

export type Puzzle = {
  id: string;
  fen: string;
  solutionUci: string[];
  rating?: number;
  themes?: string[];
};

function norm4(uci: string) {
  return uci.slice(0, 4);
}

export function checkAndAdvance(params: {
  puzzle: Puzzle;
  step: number;
  lastMoveUci: string | null;
  playUci: (uci: string) => boolean;
}): { step: number; status: "idle" | "win" | "lose"; didAutoReply: boolean } {
  const { puzzle, step, lastMoveUci, playUci } = params;

  if (!lastMoveUci) return { step, status: "idle", didAutoReply: false };

  const expectedUser = puzzle.solutionUci[step];
  if (!expectedUser) return { step, status: "win", didAutoReply: false };

  
  if (norm4(lastMoveUci) !== norm4(expectedUser)) {
    return { step, status: "lose", didAutoReply: false };
  }

  let nextStep = step + 1;

  
  if (nextStep >= puzzle.solutionUci.length) {
    return { step: nextStep, status: "win", didAutoReply: false };
  }

 
  const opponentUci = puzzle.solutionUci[nextStep];
  const ok = playUci(opponentUci);

  
  if (!ok) {
    return { step: nextStep, status: "lose", didAutoReply: false };
  }

  nextStep += 1;

  
  if (nextStep >= puzzle.solutionUci.length) {
    return { step: nextStep, status: "win", didAutoReply: true };
  }

  return { step: nextStep, status: "idle", didAutoReply: true };
}
