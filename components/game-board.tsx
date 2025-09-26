"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreEntry } from "@/components/score-entry";
import { Scoreboard } from "@/components/scoreboard";
import { FinalRanking } from "@/components/final-ranking";
import { RotateCcw, Plus, Trophy, Mic, MicOff } from "lucide-react";
import type { GameState, Round } from "@/app/page";
import { ConfirmationModal } from "@/components/confirmation-modal";
import { useVoiceControl } from "@/hooks/useVoiceControl";
import { parseVoiceCommand } from "@/utils/voiceCommandParser";

interface GameBoardProps {
  gameState: GameState;
  setGameState: (gameState: GameState) => void;
  onResetGame: () => void;
}

export function GameBoard({
  gameState,
  setGameState,
  onResetGame,
}: GameBoardProps) {
  const [showScoreEntry, setShowScoreEntry] = useState(false);
  const [showResetConfirmation, setShowResetConfirmation] = useState(false);
  const [editingRoundId, setEditingRoundId] = useState<string | null>(null);
  const [showVoiceControl, setShowVoiceControl] = useState(false);
  const [voiceData, setVoiceData] = useState<any>(null);
  const [startGuidedVoice, setStartGuidedVoice] = useState(false);

  // Voice control setup
  const {
    isListening,
    isSupported,
    transcript,
    error,
    startListening,
    stopListening,
  } = useVoiceControl({
    onCommand: (command) => {
      const data = parseVoiceCommand(command, gameState.players);

      // Handle voice commands
      if (
        data.action === "create_round" ||
        command.toLowerCase().includes("create") ||
        command.toLowerCase().includes("new round") ||
        command.toLowerCase().includes("add round")
      ) {
        setShowScoreEntry(true);
        setEditingRoundId(null);
        // Clear any existing voice data to start fresh
        setVoiceData(null);
        // Trigger guided voice control
        setStartGuidedVoice(true);
      }

      // Store voice data for ScoreEntry component
      if (Object.keys(data).length > 0) {
        setVoiceData(data);
      }
    },
    onError: (error) => {
      console.error("Voice control error:", error);
    },
    continuous: true,
    interimResults: true,
  });

  const addRound = (roundData: Omit<Round, "id" | "roundNumber">) => {
    if (editingRoundId) {
      // Update existing round
      updateRound(roundData);
    } else {
      // Add new round
      const newRound: Round = {
        ...roundData,
        id: `round-${gameState.currentRound}`,
        roundNumber: gameState.currentRound,
      };

      // Calculate score changes based on bidding success
      const updatedPlayers = gameState.players.map((player) => {
        const roundScore = roundData.scores[player.id] || 0;
        return {
          ...player,
          score: player.score + roundScore,
        };
      });

      setGameState({
        ...gameState,
        players: updatedPlayers,
        rounds: [...gameState.rounds, newRound],
        currentRound: gameState.currentRound + 1,
      });
    }

    setShowScoreEntry(false);
    setEditingRoundId(null);
  };

  const updateRound = (roundData: Omit<Round, "id" | "roundNumber">) => {
    if (!editingRoundId) return;

    const roundIndex = gameState.rounds.findIndex(
      (round) => round.id === editingRoundId
    );
    if (roundIndex === -1) return;

    const oldRound = gameState.rounds[roundIndex];

    // Calculate the difference in scores
    const scoreDifferences: Record<string, number> = {};
    gameState.players.forEach((player) => {
      const oldScore = oldRound.scores[player.id] || 0;
      const newScore = roundData.scores[player.id] || 0;
      scoreDifferences[player.id] = newScore - oldScore;
    });

    // Update players with the score differences
    const updatedPlayers = gameState.players.map((player) => {
      const scoreDifference = scoreDifferences[player.id] || 0;
      return {
        ...player,
        score: player.score + scoreDifference,
      };
    });

    // Update the round
    const updatedRound: Round = {
      ...roundData,
      id: editingRoundId,
      roundNumber: oldRound.roundNumber,
    };

    const updatedRounds = [...gameState.rounds];
    updatedRounds[roundIndex] = updatedRound;

    setGameState({
      ...gameState,
      players: updatedPlayers,
      rounds: updatedRounds,
    });
  };

  const handleEditRound = (roundId: string) => {
    setEditingRoundId(roundId);
    setShowScoreEntry(true);
  };

  const finishGame = () => {
    setGameState({
      ...gameState,
      gameFinished: true,
    });
  };

  const handleResetClick = () => {
    setShowResetConfirmation(true);
  };

  const handleResetConfirm = () => {
    setShowResetConfirmation(false);
    onResetGame();
  };

  const handleContinueGame = () => {
    setGameState({
      ...gameState,
      gameFinished: false,
    });
  };

  const sortedPlayers = [...gameState.players].sort(
    (a, b) => b.score - a.score
  );

  if (gameState.gameFinished) {
    return (
      <FinalRanking
        gameState={gameState}
        onResetGame={onResetGame}
        onContinueGame={handleContinueGame}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-full">
      <Card className="bg-gradient-to-r from-primary/10 via-background to-secondary/10 border-primary/20 shadow-lg">
        <CardContent className="p-4">
          <div className="overflow-x-auto">
            <div className="flex gap-3 justify-center min-w-max px-2">
              {sortedPlayers.map((player) => (
                <div
                  key={player.id}
                  className="text-center min-w-[85px] flex-shrink-0 p-3 rounded-lg bg-card/50 border border-border/30"
                >
                  <div className="font-semibold text-sm truncate mb-1 text-foreground">
                    {player.name}
                  </div>
                  <div
                    className={`text-2xl font-bold leading-none ${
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
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="text-center sm:text-left">
          <h2 className="text-3xl font-bold font-serif text-primary">
            Round {gameState.currentRound}
          </h2>
          <p className="text-muted-foreground mt-1">
            {gameState.rounds.length} round
            {gameState.rounds.length !== 1 ? "s" : ""} completed
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 w-full">
          <Button
            variant="outline"
            onClick={handleResetClick}
            className="h-12 bg-background/50 border-border/50 hover:bg-muted/50"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset Game
          </Button>
          <Button
            onClick={() => setShowScoreEntry(true)}
            className="h-12 bg-primary hover:bg-primary/90"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Round
          </Button>
          <Button
            onClick={finishGame}
            variant="secondary"
            className="h-12 bg-secondary hover:bg-secondary/80"
          >
            <Trophy className="h-4 w-4 mr-2" />
            Finish Game
          </Button>
          {isSupported && (
            <Button
              onClick={isListening ? stopListening : startListening}
              variant={isListening ? "destructive" : "outline"}
              className="h-12"
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4 mr-2" />
                  Stop Voice
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  Voice Control
                </>
              )}
            </Button>
          )}
        </div>

        {/* Voice Control Status */}
        {isSupported && (isListening || transcript || error) && (
          <Card className="border-2 border-primary/20">
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${isListening ? "bg-red-500 animate-pulse" : "bg-gray-400"}`}
                  ></div>
                  <span className="text-sm font-medium">
                    {isListening ? "Listening..." : "Voice Control Ready"}
                  </span>
                </div>

                {transcript && (
                  <div className="p-2 bg-blue-50 rounded text-sm">
                    <strong>You said:</strong> "{transcript}"
                  </div>
                )}

                {error && (
                  <div className="p-2 bg-red-50 border border-red-200 rounded text-sm text-red-600">
                    <strong>Error:</strong> {error}
                  </div>
                )}

                <div className="text-xs text-gray-500 space-y-1">
                  <div>
                    <strong>Main Commands:</strong>
                  </div>
                  <div>• "Create a new round" - Opens score entry</div>
                  <div>• "Add round" - Opens score entry</div>
                  <div>• "New round" - Opens score entry</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Score Entry Modal */}
      {showScoreEntry && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle className="font-serif">
              {editingRoundId
                ? `Edit Round ${gameState.rounds.find((r) => r.id === editingRoundId)?.roundNumber} Scores`
                : `Enter Round ${gameState.currentRound} Scores`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreEntry
              players={gameState.players}
              onSubmit={addRound}
              onCancel={() => {
                setShowScoreEntry(false);
                setEditingRoundId(null);
                setVoiceData(null);
              }}
              editingRound={
                editingRoundId
                  ? gameState.rounds.find((r) => r.id === editingRoundId)
                  : undefined
              }
              voiceData={voiceData}
              onVoiceDataProcessed={() => setVoiceData(null)}
              startGuidedVoice={startGuidedVoice}
              onGuidedVoiceStarted={() => setStartGuidedVoice(false)}
            />
          </CardContent>
        </Card>
      )}

      {/* Scoreboard */}
      {gameState.rounds.length > 0 && (
        <Scoreboard gameState={gameState} onEditRound={handleEditRound} />
      )}

      <ConfirmationModal
        isOpen={showResetConfirmation}
        onClose={() => setShowResetConfirmation(false)}
        onConfirm={handleResetConfirm}
        title="Reset Game"
        message="Are you sure you want to reset the game? This will delete all current progress and cannot be undone."
        confirmText="Yes, Reset Game"
        cancelText="Cancel"
      />
    </div>
  );
}
