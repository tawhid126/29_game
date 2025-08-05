import { GameStateType, PlayerType, CardType, CardSuitType, CardRankType, GameParticipant } from "./schema";
// Browser-compatible UUID generation
function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Card deck setup - 32 cards (J, 9, A, 10, K, Q, 8, 7 of each suit)
const SUITS: CardSuitType[] = ["hearts", "diamonds", "clubs", "spades"];
const RANKS: CardRankType[] = ["J", "9", "A", "10", "K", "Q", "8", "7"];

// Card point values
const CARD_POINTS: Record<CardRankType, number> = {
  "J": 3,
  "9": 2,
  "A": 1,
  "10": 1,
  "K": 0,
  "Q": 0,
  "8": 0,
  "7": 0
};

// Card ranking for trick-taking (higher index = higher rank)
export const CARD_RANKING: Record<CardRankType, number> = {
  "7": 0,
  "8": 1,
  "Q": 2,
  "K": 3,
  "10": 4,
  "A": 5,
  "9": 6,
  "J": 7
};

export function createDeck(): CardType[] {
  const deck: CardType[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit}-${rank}`,
        suit,
        rank
      });
    }
  }
  return shuffleDeck(deck);
}

export function shuffleDeck(deck: CardType[]): CardType[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function dealCards(deck: CardType[], numPlayers: number, cardsPerRound: number): CardType[][] {
  const hands: CardType[][] = Array(numPlayers).fill(null).map(() => []);
  
  for (let i = 0; i < cardsPerRound; i++) {
    for (let player = 0; player < numPlayers; player++) {
      if (deck.length > 0) {
        hands[player].push(deck.pop()!);
      }
    }
  }
  
  return hands;
}

export function calculateCardValue(card: CardType): number {
  return CARD_POINTS[card.rank];
}

export function getTrickWinner(
  trickCards: { playerId: string; card: CardType }[],
  trump: CardSuitType | undefined,
  leadSuit: CardSuitType
): string {
  let winnerIndex = 0;
  let highestCard = trickCards[0];

  for (let i = 1; i < trickCards.length; i++) {
    const currentCard = trickCards[i];
    
    // Trump cards beat non-trump cards
    if (trump && currentCard.card.suit === trump && highestCard.card.suit !== trump) {
      winnerIndex = i;
      highestCard = currentCard;
      continue;
    }
    
    // If both are trump or both are not trump, compare ranks
    if (currentCard.card.suit === highestCard.card.suit) {
      if (CARD_RANKING[currentCard.card.rank] > CARD_RANKING[highestCard.card.rank]) {
        winnerIndex = i;
        highestCard = currentCard;
      }
    }
    // If current card follows lead suit and winner doesn't (and neither is trump)
    else if (trump && currentCard.card.suit === leadSuit && 
             highestCard.card.suit !== leadSuit && 
             highestCard.card.suit !== trump) {
      winnerIndex = i;
      highestCard = currentCard;
    }
  }

  return trickCards[winnerIndex].playerId;
}

export function calculateTrickPoints(trickCards: { playerId: string; card: CardType }[]): number {
  return trickCards.reduce((total, { card }) => total + calculateCardValue(card), 0);
}

export function checkMarriage(cards: CardType[], trump: CardSuitType): boolean {
  const trumpCards = cards.filter(card => card.suit === trump);
  const hasKing = trumpCards.some(card => card.rank === "K");
  const hasQueen = trumpCards.some(card => card.rank === "Q");
  return hasKing && hasQueen;
}

export function canFollowSuit(hand: CardType[], leadSuit: CardSuitType): boolean {
  return hand.some(card => card.suit === leadSuit);
}

export function getValidPlays(
  hand: CardType[], 
  leadSuit: CardSuitType | null, 
  trump: CardSuitType | undefined
): CardType[] {
  // If no lead suit (first card of trick), all cards are valid
  if (!leadSuit) {
    return [...hand];
  }

  // Must follow suit if possible
  const suitCards = hand.filter(card => card.suit === leadSuit);
  if (suitCards.length > 0) {
    return suitCards;
  }

  // If can't follow suit, all remaining cards are valid
  return [...hand];
}

export function createGameEngine(roomId: string, participants: GameParticipant[]): GameStateType {
  const deck = createDeck();
  const players: PlayerType[] = participants.map(p => ({
    id: p.userId || `ai-${p.playerPosition}`,
    name: p.isAI ? `AI Player ${p.playerPosition + 1}` : `Player ${p.playerPosition + 1}`,
    position: p.playerPosition,
    team: p.team,
    isHuman: !p.isAI,
    cards: [],
    isConnected: true
  }));

  // Deal initial 4 cards to each player
  const initialHands = dealCards([...deck], 4, 4);
  players.forEach((player, index) => {
    player.cards = initialHands[index] || [];
  });

  const gameState: GameStateType = {
    id: roomId,
    mode: "online",
    status: "bidding",
    players,
    currentPlayer: 0,
    dealer: Math.floor(Math.random() * 4),
    currentRound: 1,
    currentTrick: 1,
    bids: [],
    currentBid: 0,
    winningBid: 0,
    deck: deck.slice(16), // Remaining cards after initial deal
    playedCards: [],
    currentTrickCards: [],
    scores: { team1: 0, team2: 0 },
    gamePoints: { team1: 0, team2: 0 },
    marriageBonus: { team1: 0, team2: 0 },
    completedTricks: [],
    trumpRevealed: false
  };

  return gameState;
}

export function createSinglePlayerGame(): GameStateType {
  const gameId = generateUUID();
  const deck = createDeck();
  
  const players: PlayerType[] = [
    {
      id: "human-player",
      name: "You",
      position: 0,
      team: 1,
      isHuman: true,
      cards: [],
      isConnected: true
    },
    {
      id: "ai-player-1",
      name: "AI Player 2",
      position: 1,
      team: 1,
      isHuman: false,
      cards: [],
      isConnected: true
    },
    {
      id: "ai-player-2", 
      name: "AI Player 3",
      position: 2,
      team: 2,
      isHuman: false,
      cards: [],
      isConnected: true
    },
    {
      id: "ai-player-3",
      name: "AI Player 4", 
      position: 3,
      team: 2,
      isHuman: false,
      cards: [],
      isConnected: true
    }
  ];

  // Deal initial 4 cards to each player
  const initialHands = dealCards([...deck], 4, 4);
  players.forEach((player, index) => {
    player.cards = initialHands[index] || [];
  });

  const gameState: GameStateType = {
    id: gameId,
    mode: "single",
    status: "bidding",
    players,
    currentPlayer: 1, // Start with player after dealer
    dealer: 0,
    currentRound: 1,
    currentTrick: 1,
    bids: [],
    currentBid: 0,
    winningBid: 0,
    deck: deck.slice(16), // Remaining cards after initial deal
    playedCards: [],
    currentTrickCards: [],
    scores: { team1: 0, team2: 0 },
    gamePoints: { team1: 0, team2: 0 },
    marriageBonus: { team1: 0, team2: 0 },
    completedTricks: [],
    trumpRevealed: false
  };

  return gameState;
}

export function processBid(
  gameState: GameStateType, 
  playerId: string, 
  bidAmount: number, 
  passed: boolean = false
): GameStateType {
  const newState = { ...gameState };
  
  // Add bid to history
  newState.bids.push({
    playerId,
    amount: bidAmount,
    passed
  });

  // Update current bid if this is a valid bid
  if (!passed && bidAmount > newState.currentBid) {
    newState.currentBid = bidAmount;
    newState.biddingPlayer = playerId;
  }

  // Move to next player
  newState.currentPlayer = (newState.currentPlayer + 1) % 4;

  // Check if bidding is complete (all players have bid/passed)
  if (newState.bids.length >= 4) {
    const validBids = newState.bids.filter(b => !b.passed);
    if (validBids.length > 0) {
      const winningBid = Math.max(...validBids.map(b => b.amount));
      const winner = validBids.find(b => b.amount === winningBid);
      
      if (winner) {
        newState.winningBid = winningBid;
        newState.winningBidder = winner.playerId;
        newState.status = "trump_selection";
        newState.currentPlayer = newState.players.findIndex(p => p.id === winner.playerId);
      }
    } else {
      // All players passed - redeal
      return createSinglePlayerGame();
    }
  }

  return newState;
}

export function setTrumpSuit(gameState: GameStateType, trump: CardSuitType): GameStateType {
  const newState = { ...gameState };
  
  newState.trump = trump;
  newState.status = "playing";
  newState.currentPlayer = (newState.dealer + 1) % 4; // Player after dealer starts
  
  // Deal remaining 4 cards to each player
  const remainingHands = dealCards([...newState.deck], 4, 4);
  newState.players.forEach((player, index) => {
    player.cards.push(...(remainingHands[index] || []));
  });
  
  newState.deck = [];
  
  return newState;
}

export function playCardToTrick(
  gameState: GameStateType, 
  playerId: string, 
  card: CardType
): GameStateType {
  const newState = { ...gameState };
  
  // Add card to current trick
  newState.currentTrickCards.push({ playerId, card });
  
  // Remove card from player's hand
  const player = newState.players.find(p => p.id === playerId);
  if (player) {
    player.cards = player.cards.filter(c => c.id !== card.id);
  }
  
  // Check if trump should be revealed
  if (!newState.trumpRevealed && newState.currentTrickCards.length > 1) {
    const leadSuit = newState.currentTrickCards[0].card.suit;
    if (card.suit !== leadSuit && newState.trump) {
      newState.trumpRevealed = true;
    }
  }
  
  // Check if trick is complete
  if (newState.currentTrickCards.length === 4) {
    const leadSuit = newState.currentTrickCards[0].card.suit;
    const winner = getTrickWinner(newState.currentTrickCards, newState.trump, leadSuit);
    const points = calculateTrickPoints(newState.currentTrickCards);
    
    // Add completed trick
    newState.completedTricks.push({
      number: newState.currentTrick,
      winner,
      cards: [...newState.currentTrickCards],
      points
    });
    
    // Update scores
    const winnerPlayer = newState.players.find(p => p.id === winner);
    if (winnerPlayer) {
      if (winnerPlayer.team === 1) {
        newState.scores.team1 += points;
      } else {
        newState.scores.team2 += points;
      }
    }
    
    // Clear current trick
    newState.currentTrickCards = [];
    newState.currentTrick++;
    
    // Winner leads next trick
    newState.currentPlayer = newState.players.findIndex(p => p.id === winner);
    
    // Check if round is complete (8 tricks played)
    if (newState.completedTricks.length === 8) {
      return endRound(newState);
    }
  } else {
    // Move to next player
    newState.currentPlayer = (newState.currentPlayer + 1) % 4;
  }
  
  return newState;
}

function endRound(gameState: GameStateType): GameStateType {
  const newState = { ...gameState };
  
  // Calculate final scores and game points
  const biddingTeam = newState.winningBidder ? 
    newState.players.find(p => p.id === newState.winningBidder)?.team : 1;
  
  if (biddingTeam) {
    const biddingTeamScore = biddingTeam === 1 ? newState.scores.team1 : newState.scores.team2;
    
    if (biddingTeamScore >= newState.winningBid) {
      // Bidding team succeeded
      if (biddingTeam === 1) {
        newState.gamePoints.team1++;
      } else {
        newState.gamePoints.team2++;
      }
    } else {
      // Bidding team failed
      if (biddingTeam === 1) {
        newState.gamePoints.team1--;
      } else {
        newState.gamePoints.team2--;
      }
    }
  }
  
  // Check for game end condition (+6 or -6 game points)
  if (Math.abs(newState.gamePoints.team1) >= 6 || Math.abs(newState.gamePoints.team2) >= 6) {
    newState.status = "finished";
  } else {
    // Start new round
    newState.currentRound++;
    newState.currentTrick = 1;
    newState.status = "bidding";
    newState.bids = [];
    newState.currentBid = 0;
    newState.winningBid = 0;
    newState.winningBidder = undefined;
    newState.trump = undefined;
    newState.trumpRevealed = false;
    newState.scores = { team1: 0, team2: 0 };
    newState.completedTricks = [];
    newState.currentTrickCards = [];
    
    // Deal new cards
    const newDeck = createDeck();
    const newHands = dealCards([...newDeck], 4, 4);
    newState.players.forEach((player, index) => {
      player.cards = newHands[index] || [];
    });
    newState.deck = newDeck.slice(16);
    
    // Rotate dealer
    newState.dealer = (newState.dealer + 1) % 4;
    newState.currentPlayer = (newState.dealer + 1) % 4;
  }
  
  return newState;
}