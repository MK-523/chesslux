import { Chess, Square } from "chess.js";
import { create } from "zustand";
import {
  createPosition,
  MoveSource,
  playMove as playDomainMove,
  playUci as playDomainUci,
  Promotion,
  replaySanMoves,
} from "../chess/domain/game";

export type GameMode = "LOCAL" | "PUZZLE" | "ANALYSIS";

type ChessState = {
  mode: GameMode;
  chess: Chess;
  fen: string;
  historySAN: string[];
  selectedSquare: string | null;
  legalTargets: string[];
  lastMoveUci: string | null;
  lastMoveSource: MoveSource | null;
  lastError: string | null;
  setMode: (mode: GameMode) => void;
  reset: (fen?: string) => boolean;
  select: (square: string | null) => void;
  playMove: (from: string, to: string, promotion?: Promotion) => boolean;
  playUci: (uci: string, source?: MoveSource) => boolean;
  loadSANMoves: (moves: string[]) => boolean;
  undo: () => boolean;
  clearError: () => void;
};

function gameState(chess: Chess) {
  return {
    chess,
    fen: chess.fen(),
    historySAN: chess.history(),
    selectedSquare: null,
    legalTargets: [],
  };
}

export const useChessStore = create<ChessState>((set, get) => {
  const chess = new Chess();
  return {
    mode: "LOCAL",
    ...gameState(chess),
    lastMoveUci: null,
    lastMoveSource: null,
    lastError: null,
    setMode: (mode) => set({ mode }),
    reset: (fen) => {
      const result = createPosition(fen);
      if (!result.ok) {
        set({ lastError: result.error, selectedSquare: null, legalTargets: [] });
        return false;
      }
      set({
        ...gameState(result.chess),
        lastMoveUci: null,
        lastMoveSource: null,
        lastError: null,
      });
      return true;
    },
    select: (square) => {
      if (!square) {
        set({ selectedSquare: null, legalTargets: [] });
        return;
      }
      try {
        const moves = get().chess.moves({ square: square as Square, verbose: true });
        set({
          selectedSquare: square,
          legalTargets: moves.map((move) => move.to),
          lastError: null,
        });
      } catch {
        set({ selectedSquare: null, legalTargets: [], lastError: "Invalid square." });
      }
    },
    playMove: (from, to, promotion = "q") => {
      const chess = get().chess;
      const result = playDomainMove(chess, from, to, promotion);
      if (!result.ok) {
        set({ lastError: "That move is not legal.", selectedSquare: null, legalTargets: [] });
        return false;
      }
      set({
        ...gameState(chess),
        lastMoveUci: result.uci,
        lastMoveSource: "user",
        lastError: null,
      });
      return true;
    },
    playUci: (uci, source = "system") => {
      const chess = get().chess;
      const result = playDomainUci(chess, uci);
      if (!result.ok) {
        set({ lastError: result.error });
        return false;
      }
      set({
        ...gameState(chess),
        lastMoveUci: result.uci,
        lastMoveSource: source,
        lastError: null,
      });
      return true;
    },
    loadSANMoves: (moves) => {
      const result = replaySanMoves(moves);
      set({
        ...gameState(result.chess),
        lastMoveUci: null,
        lastMoveSource: null,
        lastError: result.ok ? null : result.error,
      });
      return result.ok;
    },
    undo: () => {
      const chess = get().chess;
      const undone = chess.undo();
      if (!undone) {
        set({ lastError: "There is no move to undo." });
        return false;
      }
      set({
        ...gameState(chess),
        lastMoveUci: null,
        lastMoveSource: null,
        lastError: null,
      });
      return true;
    },
    clearError: () => set({ lastError: null }),
  };
});
