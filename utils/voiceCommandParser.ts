export interface VoiceCommandData {
  bidAmount?: number;
  bidPlayer?: string;
  teamMembers?: string[];
  result?: "Win" | "Loss";
  action?: "create_round" | "add_round";
}

export function parseVoiceCommand(
  command: string,
  availablePlayers: { id: string; name: string }[]
): VoiceCommandData {
  const lowerCommand = command.toLowerCase().trim();
  const result: VoiceCommandData = {};

  // Extract bid amount - more flexible patterns
  // First try to match with keywords
  let bidAmountMatch = lowerCommand.match(
    /(?:bid amount is?|bid is?|amount is?|set bid|bid)\s*(\d+)/
  );

  // If no keyword match, try to match standalone numbers (for guided voice control)
  if (!bidAmountMatch) {
    bidAmountMatch = lowerCommand.match(/^(\d+)$/);
  }

  if (bidAmountMatch) {
    result.bidAmount = parseInt(bidAmountMatch[1], 10);
  }

  // Extract bid player - more flexible patterns
  // First try to match with keywords
  let bidPlayerMatch = lowerCommand.match(
    /(?:bid player is?|player is?|bidder is?|set player)\s*([a-zA-Z\s]+?)(?:\s|$|,|\.)/
  );

  // If no keyword match, try to match standalone names (for guided voice control)
  if (!bidPlayerMatch) {
    // Check if the command is just a player name
    const player = availablePlayers.find(
      (p) => lowerCommand === p.name.toLowerCase()
    );
    if (player) {
      result.bidPlayer = player.id;
    }
  } else {
    const playerName = bidPlayerMatch[1].trim();
    const player = availablePlayers.find(
      (p) =>
        p.name.toLowerCase().includes(playerName.toLowerCase()) ||
        playerName.toLowerCase().includes(p.name.toLowerCase())
    );
    if (player) {
      result.bidPlayer = player.id;
    }
  }

  // Extract team members
  // First try to match with keywords
  let teamMemberMatches = lowerCommand.match(
    /(?:team members? are?|team is?|members? are?)\s*([a-zA-Z\s,]+?)(?:\s|$|,|\.)/
  );

  // If no keyword match, try to match standalone names (for guided voice control)
  if (!teamMemberMatches) {
    // Check if the command contains just player names separated by spaces
    const words = lowerCommand.split(/\s+/);
    const teamMembers: string[] = [];

    words.forEach((word) => {
      const player = availablePlayers.find(
        (p) => p.name.toLowerCase() === word.toLowerCase()
      );
      if (player) {
        teamMembers.push(player.id);
      }
    });

    if (teamMembers.length > 0) {
      result.teamMembers = teamMembers;
    }
  } else {
    const memberNames = teamMemberMatches[1]
      .split(/[,\s]+/)
      .filter((name) => name.trim());
    const teamMembers: string[] = [];

    memberNames.forEach((memberName) => {
      const player = availablePlayers.find(
        (p) =>
          p.name.toLowerCase().includes(memberName.toLowerCase()) ||
          memberName.toLowerCase().includes(p.name.toLowerCase())
      );
      if (player) {
        teamMembers.push(player.id);
      }
    });

    if (teamMembers.length > 0) {
      result.teamMembers = teamMembers;
    }
  }

  // Extract result - more flexible patterns
  if (
    lowerCommand.includes("wins") ||
    lowerCommand.includes("win") ||
    lowerCommand.includes("won")
  ) {
    result.result = "Win";
  } else if (
    lowerCommand.includes("loses") ||
    lowerCommand.includes("loss") ||
    lowerCommand.includes("lost")
  ) {
    result.result = "Loss";
  } else if (lowerCommand === "win" || lowerCommand === "wins") {
    result.result = "Win";
  } else if (
    lowerCommand === "lose" ||
    lowerCommand === "loses" ||
    lowerCommand === "loss"
  ) {
    result.result = "Loss";
  }

  // Extract action
  if (
    lowerCommand.includes("create") ||
    lowerCommand.includes("add") ||
    lowerCommand.includes("new round")
  ) {
    result.action = "create_round";
  }

  return result;
}

export function formatVoiceCommand(
  data: VoiceCommandData,
  players: { id: string; name: string }[]
): string {
  const parts: string[] = [];

  if (data.bidAmount) {
    parts.push(`Bid amount is ${data.bidAmount}`);
  }

  if (data.bidPlayer) {
    const player = players.find((p) => p.id === data.bidPlayer);
    if (player) {
      parts.push(`Bid player is ${player.name}`);
    }
  }

  if (data.teamMembers && data.teamMembers.length > 0) {
    const memberNames = data.teamMembers
      .map((id) => players.find((p) => p.id === id)?.name)
      .filter(Boolean);
    if (memberNames.length > 0) {
      parts.push(`Team members are ${memberNames.join(", ")}`);
    }
  }

  if (data.result) {
    parts.push(`Bid team ${data.result === "Win" ? "wins" : "loses"}`);
  }

  return parts.join(". ");
}
