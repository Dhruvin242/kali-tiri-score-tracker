"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, RotateCcw, Play } from "lucide-react";
import type { GameState } from "@/app/page";

interface FinalRankingProps {
  gameState: GameState;
  onResetGame: () => void;
  onContinueGame?: () => void;
}

export function FinalRanking({
  gameState,
  onResetGame,
  onContinueGame,
}: FinalRankingProps) {
  const rankedPlayers = [...gameState.players].sort(
    (a, b) => b.score - a.score
  );

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return (
          <div className="h-6 w-6 flex items-center justify-center text-lg font-bold text-muted-foreground">
            {rank}
          </div>
        );
    }
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <Badge className="bg-yellow-500 text-yellow-50">1st Place</Badge>
        );
      case 2:
        return <Badge variant="secondary">2nd Place</Badge>;
      case 3:
        return <Badge variant="outline">3rd Place</Badge>;
      default:
        return <Badge variant="outline">{rank}th Place</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold font-serif mb-2">Game Complete!</h2>
        <p className="text-muted-foreground">Final Rankings</p>
      </div>

      <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
        <CardHeader>
          <CardTitle className="text-center font-serif">Final Scores</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {rankedPlayers.map((player, index) => {
              const rank = index + 1;
              return (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    rank === 1
                      ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {getRankIcon(rank)}
                    <div>
                      <div className="font-semibold text-lg">{player.name}</div>
                      {getRankBadge(rank)}
                    </div>
                  </div>
                  <div
                    className={`text-2xl font-bold ${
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
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="text-center space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {onContinueGame && (
            <Button onClick={onContinueGame} size="lg" variant="outline">
              <Play className="h-5 w-5 mr-2" />
              Continue Game
            </Button>
          )}
          <Button onClick={onResetGame} size="lg">
            <RotateCcw className="h-5 w-5 mr-2" />
            Start New Game
          </Button>
        </div>
      </div>

      {/* Game Summary */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base">Game Summary</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="font-medium">Total Rounds</div>
              <div className="text-muted-foreground">
                {gameState.rounds.length}
              </div>
            </div>
            <div>
              <div className="font-medium">Winner</div>
              <div className="text-muted-foreground">
                {rankedPlayers[0]?.name}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
