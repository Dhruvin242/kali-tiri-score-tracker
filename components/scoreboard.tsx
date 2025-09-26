"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Edit } from "lucide-react";
import type { GameState } from "@/app/page";

interface ScoreboardProps {
  gameState: GameState;
  onEditRound?: (roundId: string) => void;
}

export function Scoreboard({ gameState, onEditRound }: ScoreboardProps) {
  const getRunningTotal = (playerId: string, upToRound: number) => {
    return gameState.rounds
      .slice(0, upToRound)
      .reduce((total, round) => total + (round.scores[playerId] || 0), 0);
  };

  return (
    <Card className="shadow-lg border-0 bg-gradient-to-br from-background to-muted/20">
      <CardHeader className="pb-4">
        <CardTitle className="font-serif flex items-center gap-2 text-xl">
          <Trophy className="h-6 w-6 text-primary" />
          Game History
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <div className="overflow-x-auto -mx-2 sm:mx-0">
          <div className="min-w-full inline-block align-middle">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-primary/20">
                  <th className="text-left p-3 font-bold text-primary bg-primary/5 rounded-tl-lg">
                    Round
                  </th>
                  {gameState.players.map((player, index) => (
                    <th
                      key={player.id}
                      className={`text-center p-3 font-bold text-primary bg-primary/5 min-w-[80px] ${
                        index === gameState.players.length - 1
                          ? "rounded-tr-lg"
                          : ""
                      }`}
                    >
                      <div
                        className="truncate max-w-[70px] mx-auto"
                        title={player.name}
                      >
                        {player.name}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-card">
                {gameState.rounds.map((round, index) => (
                  <tr
                    key={round.id}
                    className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                  >
                    <td className="p-3 font-semibold bg-muted/10">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="text-base">{round.roundNumber}</span>
                          {onEditRound && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onEditRound(round.id)}
                              className="h-6 w-6 p-0 hover:bg-primary/10"
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <span>Bid: {round.bidAmount}</span>
                          <span
                            className={`px-1 rounded text-[10px] ${
                              round.result === "Win"
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                            }`}
                          >
                            {round.result === "Win" ? "✓" : "✗"}
                          </span>
                        </div>
                      </div>
                    </td>
                    {gameState.players.map((player) => {
                      const roundScore = round.scores[player.id] || 0;
                      const runningTotal = getRunningTotal(
                        player.id,
                        index + 1
                      );
                      return (
                        <td key={player.id} className="text-center p-3">
                          <div className="space-y-1">
                            <div
                              className={`text-lg font-bold leading-none ${
                                roundScore > 0
                                  ? "text-green-600 dark:text-green-400"
                                  : roundScore < 0
                                    ? "text-red-600 dark:text-red-400"
                                    : "text-muted-foreground"
                              }`}
                            >
                              {roundScore > 0 ? "+" : ""}
                              {roundScore}
                            </div>
                            <div className="text-xs text-muted-foreground font-medium">
                              ({runningTotal})
                            </div>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="border-t-2 border-primary bg-gradient-to-r from-primary/10 to-secondary/10">
                  <td className="p-4 font-bold text-lg text-primary">Final</td>
                  {gameState.players.map((player) => (
                    <td key={player.id} className="text-center p-4">
                      <div
                        className={`text-xl font-bold ${
                          player.score > 0
                            ? "text-green-600 dark:text-green-400"
                            : player.score < 0
                              ? "text-red-600 dark:text-red-400"
                              : "text-muted-foreground"
                        }`}
                      >
                        {player.score > 0 ? "+" : ""}
                        {player.score}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
