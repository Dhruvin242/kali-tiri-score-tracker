"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { useVoiceControl } from "@/hooks/useVoiceControl";
import {
  parseVoiceCommand,
  formatVoiceCommand,
  VoiceCommandData,
} from "@/utils/voiceCommandParser";
import type { Player } from "@/app/page";

interface VoiceControlProps {
  players: Player[];
  onVoiceData: (data: VoiceCommandData) => void;
  onError?: (error: string) => void;
}

export function VoiceControl({
  players,
  onVoiceData,
  onError,
}: VoiceControlProps) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [parsedData, setParsedData] = useState<VoiceCommandData>({});
  const [lastCommand, setLastCommand] = useState("");
  const [debugMode, setDebugMode] = useState(false);

  const {
    isListening,
    isSupported,
    transcript,
    error,
    startListening,
    stopListening,
    clearTranscript,
  } = useVoiceControl({
    onCommand: (command) => {
      setLastCommand(command);
      const data = parseVoiceCommand(command, players);
      setParsedData(data);
      if (debugMode) {
        console.log("Voice command:", command);
        console.log("Parsed data:", data);
      }
      onVoiceData(data);
    },
    onError: (error) => {
      if (onError) onError(error);
    },
    continuous: true,
    interimResults: true,
  });

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      clearTranscript();
      setParsedData({});
      startListening();
    }
  };

  const handleToggleVoiceControl = () => {
    setIsEnabled(!isEnabled);
    if (isListening) {
      stopListening();
    }
  };

  useEffect(() => {
    if (!isEnabled && isListening) {
      stopListening();
    }
  }, [isEnabled, isListening, stopListening]);

  if (!isSupported) {
    return (
      <Card className="border-dashed border-2 border-muted-foreground/25">
        <CardContent className="p-4 text-center">
          <VolumeX className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Voice control is not supported in this browser
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Volume2 className="h-5 w-5" />
            Voice Control
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant={isEnabled ? "default" : "outline"}
              size="sm"
              onClick={handleToggleVoiceControl}
            >
              {isEnabled ? "Enabled" : "Enable"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDebugMode(!debugMode)}
              className={debugMode ? "bg-yellow-100" : ""}
            >
              Debug
            </Button>
          </div>
        </div>
      </CardHeader>

      {isEnabled && (
        <CardContent className="space-y-4">
          <div className="text-center">
            <Button
              size="lg"
              variant={isListening ? "destructive" : "default"}
              onClick={handleToggleListening}
              className="mb-4"
            >
              {isListening ? (
                <>
                  <MicOff className="h-5 w-5 mr-2" />
                  Stop Listening
                </>
              ) : (
                <>
                  <Mic className="h-5 w-5 mr-2" />
                  Start Listening
                </>
              )}
            </Button>
          </div>

          {transcript && (
            <div className="space-y-2">
              <div className="text-sm font-medium">You said:</div>
              <div className="p-3 bg-muted/50 rounded-lg text-sm">
                "{transcript}"
              </div>
            </div>
          )}

          {Object.keys(parsedData).length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium">Parsed data:</div>
              <div className="p-3 bg-primary/5 rounded-lg text-sm">
                {formatVoiceCommand(parsedData, players)}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {debugMode && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="text-sm font-medium mb-2">Debug Information:</div>
              <div className="text-xs space-y-1">
                <div>
                  <strong>Supported:</strong> {isSupported ? "Yes" : "No"}
                </div>
                <div>
                  <strong>Listening:</strong> {isListening ? "Yes" : "No"}
                </div>
                <div>
                  <strong>Last Command:</strong> "{lastCommand}"
                </div>
                <div>
                  <strong>Parsed Data:</strong>{" "}
                  {JSON.stringify(parsedData, null, 2)}
                </div>
                <div>
                  <strong>Available Players:</strong>{" "}
                  {players.map((p) => p.name).join(", ")}
                </div>
              </div>
            </div>
          )}

          <div className="text-xs text-muted-foreground space-y-1">
            <p>
              <strong>Voice Commands:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>"Create a new round" or "Add round"</li>
              <li>"Bid amount is 200" or "Set bid 200"</li>
              <li>"Bid player is John" or "Player is John"</li>
              <li>"Team members are Alice, Bob"</li>
              <li>"Bid team wins" or "Bid team loses"</li>
              <li>"Complete round" or "Submit round"</li>
            </ul>
            <p className="mt-2 text-xs">
              <strong>Note:</strong> Make sure to allow microphone access when
              prompted.
            </p>
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-sm font-medium mb-2">Troubleshooting:</div>
              <ul className="text-xs space-y-1 list-disc list-inside">
                <li>Make sure you're using HTTPS or localhost</li>
                <li>Allow microphone access when prompted</li>
                <li>Check if your microphone is working</li>
                <li>Try refreshing the page if it doesn't work</li>
                <li>Use Chrome or Edge for best compatibility</li>
              </ul>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
