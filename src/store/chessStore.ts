import { create } from "zustand";
import { Chess } from "chess.js";

export type GameMode = "LOCAL" | "PUZZLE" | "ANALYSIS";

type ChessState = {
  mode: GameMode;
  chess: Chess;
  fen: string;
  historySAN: string[];
  selectedSquare: string | null;
  legalTargets: string[];
  lastMoveUci: string | null;
  setMode: (m: GameMode) => void;
  reset: (fen?: string) => void;
  select: (sq: string | null) => void;
  playMove: (from: string, to: string, promotion?: "q" | "r" | "b" | "n") => boolean;
  playUci: (uci: string) => boolean;
  loadSANMoves: (moves: string[]) => void;
  undo: () => void;
};

export const useChessStore = create<ChessState>((set, get) => {
  const chess = new Chess();
  return {
    mode: "LOCAL",
    chess,
    fen: chess.fen(),
    historySAN: [],
    selectedSquare: null,
    legalTargets: [],
    lastMoveUci: null,

    setMode: (m) => set({ mode: m }),

    reset: (fen) => {
      const c = new Chess();
      if (fen) c.load(fen);
      set({
        chess: c,
        fen: c.fen(),
        historySAN: c.history(),
        selectedSquare: null,
        legalTargets: [],
        lastMoveUci: null,
      });
    },

    select: (sq) => {
      const c = get().chess;
      if (!sq) {
        set({ selectedSquare: null, legalTargets: [] });
        return;
      }
      const moves = c.moves({ square: sq as any, verbose: true }) as any[];
      set({
        selectedSquare: sq,
        legalTargets: moves.map((m) => m.to),
      });
    },

    playMove: (from, to, promotion) => {
      const c = get().chess;
      const move = c.move({ from: from as any, to: to as any, promotion } as any);
      if (!move) return false;

      const uci = `${move.from}${move.to}${move.promotion ? move.promotion : ""}`;

      set({
        fen: c.fen(),
        historySAN: c.history(),
        selectedSquare: null,
        legalTargets: [],
        lastMoveUci: uci,
      });

      return true;
    },

    playUci: (uci) => {
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promo = uci.length >= 5 ? (uci[4] as any) : undefined;

      const c = get().chess;
      const move = c.move({ from: from as any, to: to as any, promotion: promo } as any);
      if (!move) return false;

      const played = `${move.from}${move.to}${move.promotion ? move.promotion : ""}`;

      set({
        fen: c.fen(),
        historySAN: c.history(),
        selectedSquare: null,
        legalTargets: [],
        lastMoveUci: played,
      });

      return true;
    },

    loadSANMoves: (moves) => {
      const c = new Chess();
      for (const m of moves) {
        const ok = c.move(m as any);
        if (!ok) break;
      }
      set({
        chess: c,
        fen: c.fen(),
        historySAN: c.history(),
        selectedSquare: null,
        legalTargets: [],
        lastMoveUci: null,
      });
    },

    undo: () => {
      const c = get().chess;
      c.undo();
      set({
        fen: c.fen(),
        historySAN: c.history(),
        selectedSquare: null,
        legalTargets: [],
        lastMoveUci: null,
      });
    },
  };
});
