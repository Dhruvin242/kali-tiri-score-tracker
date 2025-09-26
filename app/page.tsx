"use client"

import { useState, useEffect } from "react"
import { GameSetup } from "@/components/game-setup"
import { GameBoard } from "@/components/game-board"
import { ThemeToggle } from "@/components/theme-toggle"

export interface Player {
  id: string
  name: string
  score: number
}

export interface Round {
  id: string
  roundNumber: number
  bidAmount: number
  bidPlayer: string
  teamMembers: string[]
  result: "Win" | "Loss"
  scores: Record<string, number>
}

export interface GameState {
  players: Player[]
  rounds: Round[]
  currentRound: number
  gameStarted: boolean
  gameFinished: boolean
}

const STORAGE_KEY = "kali-tiri-game-state"

export default function Home() {
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    rounds: [],
    currentRound: 1,
    gameStarted: false,
    gameFinished: false,
  })

  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEY)
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState)
        setGameState(parsedState)
      } catch (error) {
        console.error("Failed to load saved game state:", error)
      }
    }
  }, [])

  useEffect(() => {
    if (gameState.gameStarted) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState))
    }
  }, [gameState])

  const startGame = (players: Player[]) => {
    const newGameState = {
      players,
      rounds: [],
      currentRound: 1,
      gameStarted: true,
      gameFinished: false,
    }
    setGameState(newGameState)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newGameState))
  }

  const resetGame = () => {
    const newGameState = {
      players: [],
      rounds: [],
      currentRound: 1,
      gameStarted: false,
      gameFinished: false,
    }
    setGameState(newGameState)
    localStorage.removeItem(STORAGE_KEY)
  }

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <header className="flex items-center justify-between p-4 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <h1 className="text-xl sm:text-2xl font-bold font-serif text-foreground truncate">Kali Tiri Score Tracker</h1>
        <ThemeToggle />
      </header>

      <main className="container mx-auto px-4 py-6 max-w-4xl overflow-x-hidden">
        {!gameState.gameStarted ? (
          <GameSetup onStartGame={startGame} />
        ) : (
          <GameBoard gameState={gameState} setGameState={setGameState} onResetGame={resetGame} />
        )}
      </main>

      <footer className="border-t border-border bg-card/30 backdrop-blur-sm mt-12">
        <div className="container mx-auto px-4 py-6 max-w-4xl">
          <div className="text-center text-sm text-muted-foreground">
            <p className="font-serif">Kali Tiri (Kaali Teeri) Score Tracker</p>
            <p className="text-xs mt-1">Traditional Indian card game • Mobile-responsive design</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
