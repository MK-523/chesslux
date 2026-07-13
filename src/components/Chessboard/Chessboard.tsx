import React from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { Square } from "chess.js";
import { useChessStore } from "../../store/chessStore";
import { useSettingsStore } from "../../store/settingsStore";
import { useStatsStore } from "../../store/statsStore";
import { boardThemes, themes } from "../../theme/theme";
import { provideFeedback } from "../../services/feedback";

const WHITE_FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const WHITE_RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"];

function pieceGlyph(piece: string) {
  const map: Record<string, string> = {
    p: "♟", r: "♜", n: "♞", b: "♝", q: "♛", k: "♚",
    P: "♙", R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔",
  };
  return map[piece] ?? "";
}

export default function Chessboard({
  size = 360,
  orientation = "white",
  interactive = true,
}: {
  size?: number;
  orientation?: "white" | "black";
  interactive?: boolean;
}) {
  const { width } = useWindowDimensions();
  const resolvedSize = Math.min(size, Math.max(160, width - 32));
  const themeName = useSettingsStore((state) => state.themeName);
  const boardThemeKey = useSettingsStore((state) => state.boardThemeKey);
  const showCoords = useSettingsStore((state) => state.showCoords);
  const haptics = useSettingsStore((state) => state.haptics);
  const sounds = useSettingsStore((state) => state.sounds);
  const incrementMoves = useStatsStore((state) => state.incMoves);
  const theme = themes[themeName];
  const boardTheme = boardThemes[boardThemeKey] ?? boardThemes.blue;
  const files = orientation === "white" ? WHITE_FILES : [...WHITE_FILES].reverse();
  const ranks = orientation === "white" ? WHITE_RANKS : [...WHITE_RANKS].reverse();

  useChessStore((state) => state.fen);
  const selected = useChessStore((state) => state.selectedSquare);
  const legalTargets = useChessStore((state) => state.legalTargets);
  const select = useChessStore((state) => state.select);
  const playMove = useChessStore((state) => state.playMove);
  const chess = useChessStore((state) => state.chess);
  const squareSize = resolvedSize / 8;
  const preferences = { haptics, sounds };

  return (
    <View
      accessibilityLabel={`Chessboard, ${orientation} orientation`}
      style={{
        width: resolvedSize,
        height: resolvedSize,
        borderRadius: 18,
        overflow: "hidden",
        backgroundColor: theme.card,
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      {ranks.map((rank, rankIndex) => (
        <View key={rank} style={{ flexDirection: "row" }}>
          {files.map((file, fileIndex) => {
            const square = `${file}${rank}` as Square;
            const pieceObject = chess.get(square);
            const piece = pieceObject
              ? pieceObject.color === "w"
                ? pieceObject.type.toUpperCase()
                : pieceObject.type
              : "";
            const isLight = (Number(rank) + file.charCodeAt(0)) % 2 === 1;
            const isSelected = selected === square;
            const isTarget = legalTargets.includes(square);
            return (
              <Pressable
                key={square}
                accessibilityRole="button"
                accessibilityState={{ disabled: !interactive }}
                accessibilityLabel={`${square}${piece ? `, ${pieceObject?.color === "w" ? "white" : "black"} piece` : ", empty"}`}
                onPress={() => {
                  if (!interactive) return;
                  if (!selected) {
                    if (piece) select(square);
                    return;
                  }
                  if (square === selected) {
                    select(null);
                    return;
                  }
                  const moved = playMove(selected, square, "q");
                  if (moved) {
                    incrementMoves();
                    provideFeedback("move", preferences).catch(() => undefined);
                    return;
                  }
                  provideFeedback("error", preferences).catch(() => undefined);
                  if (piece) select(square);
                  else select(null);
                }}
                style={{
                  width: squareSize,
                  height: squareSize,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: isLight ? boardTheme.light : boardTheme.dark,
                }}
              >
                <View style={{
                  position: "absolute",
                  width: squareSize,
                  height: squareSize,
                  backgroundColor: isSelected ? "rgba(96,165,250,0.35)" : "transparent",
                }} />
                <View style={{
                  position: "absolute",
                  width: isTarget ? squareSize * 0.34 : 0,
                  height: isTarget ? squareSize * 0.34 : 0,
                  borderRadius: 999,
                  backgroundColor: "rgba(17,24,39,0.35)",
                }} />
                <Text style={{ fontSize: squareSize * 0.62 }}>{pieceGlyph(piece)}</Text>
                {showCoords && rankIndex === 7 && (
                  <Text style={{
                    position: "absolute", bottom: 4, right: 6, fontSize: 10,
                    color: isLight ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.65)",
                    fontWeight: "800",
                  }}>{file}</Text>
                )}
                {showCoords && fileIndex === 0 && (
                  <Text style={{
                    position: "absolute", top: 4, left: 6, fontSize: 10,
                    color: isLight ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.65)",
                    fontWeight: "800",
                  }}>{rank}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
