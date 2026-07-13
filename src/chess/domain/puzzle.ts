import { Chess } from "chess.js";
import { normalizeUci, playUci } from "./game";

export type PuzzleRecord = {
  id: string;
  fen: string;
  solutionUci: string[];
  rating?: number;
  themes?: string[];
};

export type PuzzleStatus = "ready" | "solved" | "incorrect" | "invalid";
export type PuzzleProgress = {
  status: PuzzleStatus;
  nextUserIndex: number;
  error?: string;
};
export type PreparedPuzzle =
  | {
      ok: true;
      startFen: string;
      solverColor: "white" | "black";
      progress: PuzzleProgress;
    }
  | { ok: false; error: string };
export type PuzzleAdvance = {
  progress: PuzzleProgress;
  autoReply: string | null;
};

function readableTheme(theme: string): string {
  return theme
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
}

export function displayThemes(themes: unknown): string[] {
  if (!Array.isArray(themes)) return [];
  return themes
    .filter((theme): theme is string => typeof theme === "string")
    .filter((theme) => /[a-z]/i.test(theme))
    .map(readableTheme)
    .filter(Boolean);
}

export function preparePuzzle(puzzle: PuzzleRecord): PreparedPuzzle {
  if (!puzzle.id || !puzzle.fen) {
    return { ok: false, error: "Puzzle metadata is incomplete." };
  }
  if (puzzle.solutionUci.length < 2 || puzzle.solutionUci.length % 2 !== 0) {
    return { ok: false, error: "Puzzle line must contain setup and solver moves." };
  }

  let chess: Chess;
  try {
    chess = new Chess(puzzle.fen);
  } catch {
    return { ok: false, error: "Puzzle position is invalid." };
  }

  let startFen = "";
  for (let index = 0; index < puzzle.solutionUci.length; index += 1) {
    const result = playUci(chess, puzzle.solutionUci[index]);
    if (!result.ok) {
      return {
        ok: false,
        error: `Puzzle line contains an illegal move at step ${index + 1}.`,
      };
    }
    if (index === 0) startFen = chess.fen();
  }

  const solverColor = startFen.split(" ")[1] === "b" ? "black" : "white";
  return {
    ok: true,
    startFen,
    solverColor,
    progress: { status: "ready", nextUserIndex: 1 },
  };
}

export function advancePuzzle(
  puzzle: PuzzleRecord,
  progress: PuzzleProgress,
  userMove: string
): PuzzleAdvance {
  if (progress.status !== "ready") return { progress, autoReply: null };

  const expected = normalizeUci(puzzle.solutionUci[progress.nextUserIndex] ?? "");
  const actual = normalizeUci(userMove);
  if (!expected || !actual) {
    return {
      progress: { ...progress, status: "invalid", error: "Puzzle move data is invalid." },
      autoReply: null,
    };
  }
  if (actual !== expected) {
    return { progress: { ...progress, status: "incorrect" }, autoReply: null };
  }

  const replyIndex = progress.nextUserIndex + 1;
  if (replyIndex >= puzzle.solutionUci.length) {
    return {
      progress: { status: "solved", nextUserIndex: replyIndex },
      autoReply: null,
    };
  }

  const autoReply = normalizeUci(puzzle.solutionUci[replyIndex]);
  const nextUserIndex = replyIndex + 1;
  if (!autoReply || nextUserIndex >= puzzle.solutionUci.length) {
    return {
      progress: {
        status: "invalid",
        nextUserIndex,
        error: "Puzzle line ends before the solver's final move.",
      },
      autoReply: null,
    };
  }

  return {
    progress: { status: "ready", nextUserIndex },
    autoReply,
  };
}

export function expectedUserMove(
  puzzle: PuzzleRecord,
  progress: PuzzleProgress
): string | null {
  if (progress.status !== "ready") return null;
  return normalizeUci(puzzle.solutionUci[progress.nextUserIndex] ?? "");
}
