"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calculator, Check, X, Users } from "lucide-react";
import { VoiceCommandData } from "@/utils/voiceCommandParser";
import type { Player, Round } from "@/app/page";

interface ScoreEntryProps {
  players: Player[];
  onSubmit: (roundData: Omit<Round, "id" | "roundNumber">) => void;
  onCancel: () => void;
  editingRound?: Round;
  voiceData?: VoiceCommandData | null;
  onVoiceDataProcessed?: () => void;
  startGuidedVoice?: boolean;
  onGuidedVoiceStarted?: () => void;
}

export function ScoreEntry({
  players,
  onSubmit,
  onCancel,
  editingRound,
  voiceData,
  onVoiceDataProcessed,
  startGuidedVoice,
  onGuidedVoiceStarted,
}: ScoreEntryProps) {
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [bidPlayer, setBidPlayer] = useState<string>("");
  const [teamMembers, setTeamMembers] = useState<string[]>([]);
  const [result, setResult] = useState<"Win" | "Loss" | "">("");
  const [currentStep, setCurrentStep] = useState<
    "bidAmount" | "bidPlayer" | "teamMembers" | "result" | null
  >(null);

  // Start guided voice control
  const startGuidedVoiceControl = () => {
    setCurrentStep("bidAmount");
  };

  // Auto-start guided voice control when triggered from GameBoard
  useEffect(() => {
    if (startGuidedVoice && !editingRound) {
      setCurrentStep("bidAmount");
      if (onGuidedVoiceStarted) {
        onGuidedVoiceStarted();
      }
    }
  }, [startGuidedVoice, editingRound, onGuidedVoiceStarted]);

  // Populate form with existing data when editing
  useEffect(() => {
    if (editingRound) {
      setBidAmount(editingRound.bidAmount);
      setBidPlayer(editingRound.bidPlayer);
      setTeamMembers(editingRound.teamMembers);
      setResult(editingRound.result);
    } else {
      // Reset form for new round
      setBidAmount(0);
      setBidPlayer("");
      setTeamMembers([]);
      setResult("");
    }
  }, [editingRound]);

  // Process voice data when received
  useEffect(() => {
    if (voiceData) {
      // Handle step-by-step voice input
      if (currentStep === "bidAmount" && voiceData.bidAmount) {
        setBidAmount(voiceData.bidAmount);
        setCurrentStep("bidPlayer");
      } else if (currentStep === "bidPlayer" && voiceData.bidPlayer) {
        setBidPlayer(voiceData.bidPlayer);
        setCurrentStep("teamMembers");
      } else if (currentStep === "teamMembers" && voiceData.teamMembers) {
        setTeamMembers(voiceData.teamMembers);
        setCurrentStep("result");
      } else if (currentStep === "result" && voiceData.result) {
        setResult(voiceData.result);
        setCurrentStep(null);
      }

      // Notify parent that voice data has been processed
      if (onVoiceDataProcessed) {
        onVoiceDataProcessed();
      }
    }
  }, [voiceData, currentStep, onVoiceDataProcessed]);

  const calculateScores = () => {
    const scores: Record<string, number> = {};

    players.forEach((player) => {
      if (player.id === bidPlayer) {
        // Bid player gets bid amount × 2 if win, -bid amount if loss
        scores[player.id] = result === "Win" ? bidAmount * 2 : -bidAmount;
      } else if (teamMembers.includes(player.id)) {
        // Team members get bid amount if win, 0 if loss
        scores[player.id] = result === "Win" ? bidAmount : 0;
      } else {
        // Other players get 0 if bid team wins, bid amount each if bid team loses
        scores[player.id] = result === "Win" ? 0 : bidAmount;
      }
    });

    return scores;
  };

  const handleTeamMemberToggle = (playerId: string) => {
    setTeamMembers((prev) =>
      prev.includes(playerId)
        ? prev.filter((id) => id !== playerId)
        : [...prev, playerId]
    );
  };

  const handleSubmit = () => {
    const scores = calculateScores();

    const roundData: Omit<Round, "id" | "roundNumber"> = {
      bidAmount,
      bidPlayer,
      teamMembers,
      result: result as "Win" | "Loss",
      scores,
    };

    onSubmit(roundData);
  };

  const canSubmit = bidAmount > 0 && bidPlayer && result;
  const scores = canSubmit ? calculateScores() : {};

  return (
    <div className="space-y-4 w-full max-w-full overflow-hidden">
      {/* Guided Voice Control */}
      {!editingRound && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold">Guided Voice Control</h3>
            <Button
              onClick={startGuidedVoiceControl}
              variant="outline"
              size="sm"
              disabled={currentStep !== null}
            >
              {currentStep ? "Voice Control Active" : "Start Voice Guide"}
            </Button>
          </div>

          {currentStep && (
            <div className="space-y-2">
              <div className="text-sm font-medium">
                Step{" "}
                {currentStep === "bidAmount"
                  ? "1"
                  : currentStep === "bidPlayer"
                    ? "2"
                    : currentStep === "teamMembers"
                      ? "3"
                      : "4"}{" "}
                of 4:
              </div>
              <div className="text-sm">
                {currentStep === "bidAmount" &&
                  "🎤 Say the bid amount (e.g., '200')"}
                {currentStep === "bidPlayer" &&
                  "🎤 Say the bid player name (e.g., 'John')"}
                {currentStep === "teamMembers" &&
                  "🎤 Say team member names (e.g., 'Alice Bob')"}
                {currentStep === "result" &&
                  "🎤 Say the result (e.g., 'wins' or 'loses')"}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Round Setup */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bid">Bid Amount</Label>
            <Input
              id="bid"
              type="number"
              placeholder="Enter bid amount"
              value={bidAmount || ""}
              onChange={(e) => setBidAmount(Number(e.target.value))}
              min="1"
              className={`w-full ${currentStep === "bidAmount" ? "ring-2 ring-blue-500 border-blue-500" : ""}`}
            />
            {currentStep === "bidAmount" && (
              <div className="text-xs text-blue-600 font-medium">
                🎤 Listening for bid amount...
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="bidder">Bid Player</Label>
            <Select value={bidPlayer} onValueChange={setBidPlayer}>
              <SelectTrigger
                className={`w-full ${currentStep === "bidPlayer" ? "ring-2 ring-blue-500 border-blue-500" : ""}`}
              >
                <SelectValue placeholder="Select bid player" />
              </SelectTrigger>
              <SelectContent>
                {players.map((player) => (
                  <SelectItem key={player.id} value={player.id}>
                    {player.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {currentStep === "bidPlayer" && (
              <div className="text-xs text-blue-600 font-medium">
                🎤 Listening for bid player name...
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Bid Player Team Members (optional)</Label>
          <div
            className={`flex flex-wrap gap-2 p-2 rounded-lg ${currentStep === "teamMembers" ? "ring-2 ring-blue-500 border-blue-500 bg-blue-50" : ""}`}
          >
            {players
              .filter((player) => player.id !== bidPlayer)
              .map((player) => (
                <Button
                  key={player.id}
                  type="button"
                  variant={
                    teamMembers.includes(player.id) ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => handleTeamMemberToggle(player.id)}
                  className="flex-shrink-0"
                >
                  <Users className="h-4 w-4 mr-2" />
                  {player.name}
                </Button>
              ))}
          </div>
          {currentStep === "teamMembers" && (
            <div className="text-xs text-blue-600 font-medium">
              🎤 Listening for team member names...
            </div>
          )}
        </div>

        <div className="space-y-3">
          <Label>Round Result</Label>
          <div
            className={`p-3 rounded-lg ${currentStep === "result" ? "ring-2 ring-blue-500 border-blue-500 bg-blue-50" : ""}`}
          >
            <RadioGroup
              value={result}
              onValueChange={(value) => setResult(value as "Win" | "Loss")}
              className="flex flex-row gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Win" id="win" />
                <Label htmlFor="win" className="cursor-pointer">
                  Win
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Loss" id="loss" />
                <Label htmlFor="loss" className="cursor-pointer">
                  Loss
                </Label>
              </div>
            </RadioGroup>
            {currentStep === "result" && (
              <div className="text-xs text-blue-600 font-medium mt-2">
                🎤 Listening for result (say 'wins' or 'loses')...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Score Preview */}
      {canSubmit && (
        <Card className="bg-muted/50">
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                <CardTitle className="text-lg">Score Preview</CardTitle>
                <Badge
                  variant={result === "Win" ? "default" : "destructive"}
                  className="ml-auto"
                >
                  {result === "Win" ? "Bid Team Wins" : "Bid Team Loses"}
                </Badge>
              </div>
            </div>
            <CardDescription className="text-sm">
              Bid: {bidAmount} | Bid Player:{" "}
              {players.find((p) => p.id === bidPlayer)?.name}
              {teamMembers.length > 0 &&
                ` + ${teamMembers.length} team member${teamMembers.length > 1 ? "s" : ""}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {players.map((player) => {
                const score = scores[player.id] || 0;
                const isBidPlayer = player.id === bidPlayer;
                const isTeamMember = teamMembers.includes(player.id);

                return (
                  <div
                    key={player.id}
                    className={`p-3 rounded-lg border ${
                      isBidPlayer || isTeamMember
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <div className="text-sm font-medium truncate">
                      {player.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {isBidPlayer
                        ? "Bid Player"
                        : isTeamMember
                          ? "Team Member"
                          : "Other"}
                    </div>
                    <div
                      className={`text-lg font-bold ${
                        score > 0
                          ? "text-green-600 dark:text-green-400"
                          : score < 0
                            ? "text-red-600 dark:text-red-400"
                            : "text-muted-foreground"
                      }`}
                    >
                      {score > 0 ? "+" : ""}
                      {score}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 w-full">
        <Button
          onClick={onCancel}
          variant="outline"
          className="w-full sm:w-auto sm:flex-1 bg-transparent"
        >
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="w-full sm:w-auto sm:flex-1"
        >
          <Check className="h-4 w-4 mr-2" />
          {editingRound ? "Update Round" : "Complete Round"}
        </Button>
      </div>
    </div>
  );
}
