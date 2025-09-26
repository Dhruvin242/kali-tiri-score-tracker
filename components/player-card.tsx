"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, TrendingUp, TrendingDown } from "lucide-react"
import type { Player } from "@/app/page"

interface PlayerCardProps {
  player: Player
  isWinner?: boolean
  roundScore?: number
}

export function PlayerCard({ player, isWinner = false, roundScore }: PlayerCardProps) {
  const getScoreColor = (score: number) => {
    if (score > 0) return "text-green-600 dark:text-green-400"
    if (score < 0) return "text-red-600 dark:text-red-400"
    return "text-muted-foreground"
  }

  const getScoreIcon = (score: number) => {
    if (score > 0) return <TrendingUp className="h-4 w-4" />
    if (score < 0) return <TrendingDown className="h-4 w-4" />
    return null
  }

  return (
    <Card className={`relative ${isWinner ? "ring-2 ring-primary" : ""}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-serif truncate">{player.name}</CardTitle>
          {isWinner && <Trophy className="h-5 w-5 text-yellow-500" />}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Total Score</span>
          <span className={`text-xl font-bold ${getScoreColor(player.score)}`}>{player.score}</span>
        </div>

        {roundScore !== undefined && (
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <span className="text-xs text-muted-foreground">This Round</span>
            <Badge
              variant={roundScore > 0 ? "default" : roundScore < 0 ? "destructive" : "secondary"}
              className="text-xs"
            >
              <span className="flex items-center gap-1">
                {getScoreIcon(roundScore)}
                {roundScore > 0 ? "+" : ""}
                {roundScore}
              </span>
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
