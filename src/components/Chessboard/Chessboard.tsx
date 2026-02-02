import React, { useMemo } from "react";
import { View, Pressable, Text } from "react-native";
import { useChessStore } from "../../store/chessStore";
import { useSettingsStore } from "../../store/settingsStore";
import { boardThemes, themes } from "../../theme/theme";

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"];

function pieceGlyph(piece: string) {
  const map: Record<string, string> = {
    p: "♟",
    r: "♜",
    n: "♞",
    b: "♝",
    q: "♛",
    k: "♚",
    P: "♙",
    R: "♖",
    N: "♘",
    B: "♗",
    Q: "♕",
    K: "♔",
  };
  return map[piece] ?? "";
}

export default function Chessboard({ size = 360 }: { size?: number }) {
  const themeName = useSettingsStore((s) => s.themeName);
  const boardThemeKey = useSettingsStore((s) => s.boardThemeKey);
  const showCoords = useSettingsStore((s) => s.showCoords);

  const t = themes[themeName];
  const bt = boardThemes[boardThemeKey] ?? boardThemes.blue;

  const fen = useChessStore((s) => s.fen);
  const selected = useChessStore((s) => s.selectedSquare);
  const legalTargets = useChessStore((s) => s.legalTargets);
  const select = useChessStore((s) => s.select);
  const playMove = useChessStore((s) => s.playMove);
  const chess = useChessStore((s) => s.chess);

  const board = useMemo(() => chess.board(), [fen]);

  const sqSize = size / 8;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 18,
        overflow: "hidden",
        backgroundColor: t.card,
        borderWidth: 1,
        borderColor: t.border,
      }}
    >
      {ranks.map((r, ri) => (
        <View key={r} style={{ flexDirection: "row" }}>
          {files.map((f, fi) => {
            const square = `${f}${r}`;
            const isLight = (ri + fi) % 2 === 0;
            const isSelected = selected === square;
            const isTarget = legalTargets.includes(square);

            const pieceObj = board[ri][fi];
            const piece = pieceObj ? (pieceObj.color === "w" ? pieceObj.type.toUpperCase() : pieceObj.type) : "";

            return (
              <Pressable
                key={square}
                onPress={() => {
                  if (!selected) {
                    if (piece) select(square);
                    return;
                  }
                  if (square === selected) {
                    select(null);
                    return;
                  }
                  const ok = playMove(selected, square, "q");
                  if (!ok) {
                    if (piece) select(square);
                    else select(null);
                  }
                }}
                style={{
                  width: sqSize,
                  height: sqSize,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: isLight ? bt.light : bt.dark,
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    width: sqSize,
                    height: sqSize,
                    backgroundColor: isSelected ? "rgba(96,165,250,0.35)" : "transparent",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    width: isTarget ? sqSize * 0.34 : 0,
                    height: isTarget ? sqSize * 0.34 : 0,
                    borderRadius: 999,
                    backgroundColor: "rgba(17,24,39,0.35)",
                  }}
                />
                <Text style={{ fontSize: sqSize * 0.62 }}>{pieceGlyph(piece)}</Text>

                {showCoords && ri === 7 && (
                  <Text
                    style={{
                      position: "absolute",
                      bottom: 4,
                      right: 6,
                      fontSize: 10,
                      color: isLight ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.55)",
                      fontWeight: "800",
                    }}
                  >
                    {f}
                  </Text>
                )}
                {showCoords && fi === 0 && (
                  <Text
                    style={{
                      position: "absolute",
                      top: 4,
                      left: 6,
                      fontSize: 10,
                      color: isLight ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.55)",
                      fontWeight: "800",
                    }}
                  >
                    {r}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
