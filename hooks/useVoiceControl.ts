"use client";

import { useState, useEffect, useCallback } from "react";

// Extend Window interface for speech recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface VoiceControlOptions {
  onCommand?: (command: string) => void;
  onError?: (error: string) => void;
  continuous?: boolean;
  interimResults?: boolean;
}

export function useVoiceControl(options: VoiceControlOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);

    // Check for HTTPS requirement
    if (location.protocol !== "https:" && location.hostname !== "localhost") {
      setError("Speech recognition requires HTTPS or localhost");
    }

    // Cleanup function
    return () => {
      if (recognitionInstance) {
        try {
          recognitionInstance.stop();
        } catch (err) {
          // Ignore errors when stopping
        }
      }
    };
  }, [recognitionInstance]);

  const startListening = useCallback(async () => {
    if (!isSupported) {
      setError("Speech recognition is not supported in this browser");
      return;
    }

    // Check for HTTPS requirement
    if (location.protocol !== "https:" && location.hostname !== "localhost") {
      setError("Speech recognition requires HTTPS or localhost");
      return;
    }

    // Stop any existing recognition instance
    if (recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (err) {
        // Ignore errors when stopping
      }
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    setRecognitionInstance(recognition);

    recognition.continuous = options.continuous || false;
    recognition.interimResults = options.interimResults || false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(finalTranscript || interimTranscript);

      if (finalTranscript && options.onCommand) {
        options.onCommand(finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      let errorMessage = `Speech recognition error: ${event.error}`;

      switch (event.error) {
        case "not-allowed":
          errorMessage =
            "Microphone access denied. Please allow microphone access in your browser settings.";
          break;
        case "no-speech":
          errorMessage = "No speech detected. Please try speaking again.";
          break;
        case "audio-capture":
          errorMessage =
            "No microphone found. Please check your microphone connection.";
          break;
        case "network":
          errorMessage =
            "Network error. Please check your internet connection.";
          break;
        case "aborted":
          // Don't show error for aborted - this is normal when stopping/starting
          return;
        default:
          errorMessage = `Speech recognition error: ${event.error}`;
      }

      setError(errorMessage);
      setIsListening(false);
      if (options.onError) {
        options.onError(event.error);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      // Small delay to ensure previous instance is fully stopped
      setTimeout(() => {
        try {
          recognition.start();
        } catch (err) {
          setError(
            "Failed to start speech recognition. Please check your microphone permissions."
          );
        }
      }, 100);
    } catch (err) {
      setError(
        "Failed to start speech recognition. Please check your microphone permissions."
      );
    }
  }, [isSupported, options]);

  const stopListening = useCallback(() => {
    if (recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (err) {
        // Ignore errors when stopping
      }
    }
    setIsListening(false);
    setRecognitionInstance(null);
  }, [recognitionInstance]);

  const clearTranscript = useCallback(() => {
    setTranscript("");
  }, []);

  return {
    isListening,
    isSupported,
    transcript,
    error,
    startListening,
    stopListening,
    clearTranscript,
  };
}
