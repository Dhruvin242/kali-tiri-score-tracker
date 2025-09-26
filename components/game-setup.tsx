"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Plus, Minus, Users } from "lucide-react"
import type { Player } from "@/app/page"

interface GameSetupProps {
  onStartGame: (players: Player[]) => void
}

export function GameSetup({ onStartGame }: GameSetupProps) {
  const [playerCount, setPlayerCount] = useState(4)
  const [playerNames, setPlayerNames] = useState<string[]>(["", "", "", ""])

  const updatePlayerCount = (count: number) => {
    const newCount = Math.max(4, Math.min(7, count))
    setPlayerCount(newCount)

    const newNames = [...playerNames]
    if (newCount > playerNames.length) {
      // Add empty names for new players
      for (let i = playerNames.length; i < newCount; i++) {
        newNames.push("")
      }
    } else {
      // Remove excess names
      newNames.splice(newCount)
    }
    setPlayerNames(newNames)
  }

  const updatePlayerName = (index: number, name: string) => {
    const newNames = [...playerNames]
    newNames[index] = name
    setPlayerNames(newNames)
  }

  const handleStartGame = () => {
    const players: Player[] = playerNames.map((name, index) => ({
      id: `player-${index + 1}`,
      name: name.trim() || `Player ${index + 1}`,
      score: 0,
    }))
    onStartGame(players)
  }

  const canStartGame = playerNames.some((name) => name.trim().length > 0)

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-serif">Setup New Game</CardTitle>
          <CardDescription>Configure players for your Kali Tiri game (4-7 players)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Player Count Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" />
              Number of Players
            </Label>
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => updatePlayerCount(playerCount - 1)}
                disabled={playerCount <= 4}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="text-2xl font-bold w-8 text-center">{playerCount}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => updatePlayerCount(playerCount + 1)}
                disabled={playerCount >= 7}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Player Names */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Player Names</Label>
            <div className="grid gap-3">
              {Array.from({ length: playerCount }, (_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Label className="w-20 text-sm text-muted-foreground">Player {index + 1}</Label>
                  <Input
                    placeholder={`Enter name for Player ${index + 1}`}
                    value={playerNames[index] || ""}
                    onChange={(e) => updatePlayerName(index, e.target.value)}
                    className="flex-1"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Game Rules Summary */}
          <Card className="bg-muted/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Game Rules Summary</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>• Total deck points: 250</div>
                <div>• 3♠ (Kaali Teeri): 30 pts</div>
                <div>• T, J, Q, K, A: 10 pts each</div>
                <div>• All 5s: 5 pts each</div>
                <div>• Other cards: 0 pts</div>
                <div>• Bidder + partner must achieve bid</div>
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleStartGame} className="w-full" size="lg" disabled={!canStartGame}>
            Start Game
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
