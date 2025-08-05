import { GameStateType, PlayerType, CardType, CardSuitType, CardRankType } from "@shared/schema";
import { getValidPlays, calculateCardValue, CARD_RANKING } from "../../../shared/gameLogic";

export class AIPlayer {
  private playerId: string;
  private difficulty: "easy" | "medium" | "hard";

  constructor(playerId: string, difficulty: "easy" | "medium" | "hard" = "medium") {
    this.playerId = playerId;
    this.difficulty = difficulty;
  }

  // AI bidding logic
  makeBid(gameState: GameStateType): { amount: number; passed: boolean } {
    const player = gameState.players.find(p => p.id === this.playerId);
    if (!player) return { amount: 0, passed: true };

    const hand = player.cards;
    const currentBid = gameState.currentBid;
    const minBid = Math.max(15, currentBid + 1);

    // Calculate hand strength
    const handStrength = this.evaluateHandStrength(hand);
    
    // Simple bidding strategy based on hand strength
    const bidThreshold = this.getBidThreshold(handStrength);
    
    if (bidThreshold >= minBid && bidThreshold <= 28) {
      // Add some randomness for realism
      const randomFactor = this.difficulty === "easy" ? 
        Math.random() * 3 - 1.5 : // ±1.5 points
        Math.random() * 1 - 0.5;  // ±0.5 points
      
      const finalBid = Math.round(bidThreshold + randomFactor);
      return { 
        amount: Math.max(minBid, Math.min(28, finalBid)), 
        passed: false 
      };
    }
    
    return { amount: 0, passed: true };
  }

  // AI trump suit selection
  selectTrumpSuit(gameState: GameStateType): CardSuitType {
    const player = gameState.players.find(p => p.id === this.playerId);
    if (!player) return "hearts";

    const hand = player.cards;
    const suitStrengths = this.evaluateSuitStrengths(hand);
    
    // Select the strongest suit as trump
    let bestSuit: CardSuitType = "hearts";
    let bestStrength = -1;

    for (const [suit, strength] of Object.entries(suitStrengths)) {
      if (strength > bestStrength) {
        bestStrength = strength;
        bestSuit = suit as CardSuitType;
      }
    }

    return bestSuit;
  }

  // AI card play logic
  playCard(gameState: GameStateType): CardType {
    const player = gameState.players.find(p => p.id === this.playerId);
    if (!player) throw new Error("Player not found");

    const hand = player.cards;
    const currentTrick = gameState.currentTrickCards;
    const trump = gameState.trump;
    const leadSuit = currentTrick.length > 0 ? currentTrick[0].card.suit : null;

    const validPlays = getValidPlays(hand, leadSuit, trump);
    
    if (validPlays.length === 1) {
      return validPlays[0];
    }

    // Different strategies based on trick position
    if (currentTrick.length === 0) {
      return this.leadCard(hand, gameState);
    } else if (currentTrick.length === 3) {
      return this.playLastCard(validPlays, currentTrick, trump);
    } else {
      return this.playMiddleCard(validPlays, currentTrick, trump, gameState);
    }
  }

  private evaluateHandStrength(hand: CardType[]): number {
    let strength = 0;
    
    // Count high-value cards
    const highCards = hand.filter(card => 
      card.rank === "J" || card.rank === "9" || card.rank === "A"
    );
    strength += highCards.length * 2;
    
    // Count total points
    const totalPoints = hand.reduce((sum, card) => sum + calculateCardValue(card), 0);
    strength += totalPoints;
    
    // Bonus for suit distribution (prefer concentrated suits for trump potential)
    const suitCounts = this.getSuitCounts(hand);
    const maxSuitCount = Math.max(...Object.values(suitCounts));
    if (maxSuitCount >= 3) strength += 2;
    if (maxSuitCount >= 4) strength += 2;
    
    // Check for potential marriages (K-Q of same suit)
    const marriages = this.countPotentialMarriages(hand);
    strength += marriages * 3;
    
    return strength;
  }

  private getBidThreshold(handStrength: number): number {
    // Convert hand strength to bid amount
    if (handStrength >= 20) return 26;
    if (handStrength >= 18) return 24;
    if (handStrength >= 16) return 22;
    if (handStrength >= 14) return 20;
    if (handStrength >= 12) return 18;
    if (handStrength >= 10) return 16;
    return 15;
  }

  private evaluateSuitStrengths(hand: CardType[]): Record<CardSuitType, number> {
    const suits: CardSuitType[] = ["hearts", "diamonds", "clubs", "spades"];
    const strengths: Record<CardSuitType, number> = {
      hearts: 0,
      diamonds: 0,
      clubs: 0,
      spades: 0
    };

    for (const suit of suits) {
      const suitCards = hand.filter(card => card.suit === suit);
      
      // Length bonus
      strengths[suit] += suitCards.length;
      
      // High card bonus
      for (const card of suitCards) {
        if (card.rank === "J") strengths[suit] += 4;
        else if (card.rank === "9") strengths[suit] += 3;
        else if (card.rank === "A") strengths[suit] += 2;
        else if (card.rank === "10") strengths[suit] += 1;
      }
      
      // Marriage bonus
      const hasKing = suitCards.some(card => card.rank === "K");
      const hasQueen = suitCards.some(card => card.rank === "Q");
      if (hasKing && hasQueen) strengths[suit] += 5;
    }

    return strengths;
  }

  private getSuitCounts(hand: CardType[]): Record<CardSuitType, number> {
    const counts: Record<CardSuitType, number> = {
      hearts: 0,
      diamonds: 0,
      clubs: 0,
      spades: 0
    };

    for (const card of hand) {
      counts[card.suit]++;
    }

    return counts;
  }

  private countPotentialMarriages(hand: CardType[]): number {
    let marriages = 0;
    const suits: CardSuitType[] = ["hearts", "diamonds", "clubs", "spades"];
    
    for (const suit of suits) {
      const suitCards = hand.filter(card => card.suit === suit);
      const hasKing = suitCards.some(card => card.rank === "K");
      const hasQueen = suitCards.some(card => card.rank === "Q");
      if (hasKing && hasQueen) marriages++;
    }

    return marriages;
  }

  private leadCard(hand: CardType[], gameState: GameStateType): CardType {
    // Lead with a high-value card if we have one
    const highCards = hand.filter(card => 
      card.rank === "J" || card.rank === "9"
    ).sort((a, b) => CARD_RANKING[b.rank] - CARD_RANKING[a.rank]);
    
    if (highCards.length > 0 && Math.random() > 0.3) {
      return highCards[0];
    }
    
    // Otherwise, lead with a mid-range card
    const midCards = hand.filter(card => 
      card.rank === "A" || card.rank === "10"
    );
    
    if (midCards.length > 0) {
      return midCards[Math.floor(Math.random() * midCards.length)];
    }
    
    // Fallback to any card
    return hand[Math.floor(Math.random() * hand.length)];
  }

  private playLastCard(
    validPlays: CardType[], 
    currentTrick: { playerId: string; card: CardType }[],
    trump: CardSuitType | undefined
  ): CardType {
    // Try to win the trick if it has valuable cards
    const trickValue = currentTrick.reduce((sum, { card }) => sum + calculateCardValue(card), 0);
    
    if (trickValue >= 3) {
      // Try to win with lowest possible card
      const winningCards = this.getWinningCards(validPlays, currentTrick, trump);
      if (winningCards.length > 0) {
        return winningCards.sort((a, b) => CARD_RANKING[a.rank] - CARD_RANKING[b.rank])[0];
      }
    }
    
    // Otherwise, play lowest card
    return validPlays.sort((a, b) => CARD_RANKING[a.rank] - CARD_RANKING[b.rank])[0];
  }

  private playMiddleCard(
    validPlays: CardType[],
    currentTrick: { playerId: string; card: CardType }[],
    trump: CardSuitType | undefined,
    gameState: GameStateType
  ): CardType {
    // Basic strategy: try to win valuable tricks, otherwise play low
    const trickValue = currentTrick.reduce((sum, { card }) => sum + calculateCardValue(card), 0);
    
    if (trickValue >= 2) {
      const winningCards = this.getWinningCards(validPlays, currentTrick, trump);
      if (winningCards.length > 0 && Math.random() > 0.4) {
        return winningCards[Math.floor(Math.random() * winningCards.length)];
      }
    }
    
    // Play a middle-value card
    const sortedCards = validPlays.sort((a, b) => CARD_RANKING[a.rank] - CARD_RANKING[b.rank]);
    const midIndex = Math.floor(sortedCards.length / 2);
    return sortedCards[midIndex] || sortedCards[0];
  }

  private getWinningCards(
    validPlays: CardType[],
    currentTrick: { playerId: string; card: CardType }[],
    trump: CardSuitType | undefined
  ): CardType[] {
    const leadSuit = currentTrick[0].card.suit;
    let currentWinner = currentTrick[0];
    
    // Find current winning card
    for (let i = 1; i < currentTrick.length; i++) {
      const card = currentTrick[i];
      if (this.cardBeats(card.card, currentWinner.card, trump, leadSuit)) {
        currentWinner = card;
      }
    }
    
    // Find cards that can beat the current winner
    return validPlays.filter(card => 
      this.cardBeats(card, currentWinner.card, trump, leadSuit)
    );
  }

  private cardBeats(
    card1: CardType, 
    card2: CardType, 
    trump: CardSuitType | undefined, 
    leadSuit: CardSuitType
  ): boolean {
    // Trump beats non-trump
    if (trump) {
      if (card1.suit === trump && card2.suit !== trump) return true;
      if (card2.suit === trump && card1.suit !== trump) return false;
    }
    
    // Both trump or both non-trump: compare ranks
    if (card1.suit === card2.suit) {
      return CARD_RANKING[card1.rank] > CARD_RANKING[card2.rank];
    }
    
    // Following lead suit beats non-following (when neither is trump)
    if (card1.suit === leadSuit && card2.suit !== leadSuit) return true;
    if (card2.suit === leadSuit && card1.suit !== leadSuit) return false;
    
    // Neither follows suit and neither is trump - first card wins
    return false;
  }
}

// Helper function to get AI move with delay for realism
export async function getAIMove(
  gameState: GameStateType, 
  playerId: string,
  moveType: "bid" | "trump" | "play"
): Promise<any> {
  const ai = new AIPlayer(playerId, "medium");
  
  // Add realistic thinking delay
  const delay = 800 + Math.random() * 1200; // 0.8-2.0 seconds
  await new Promise(resolve => setTimeout(resolve, delay));
  
  switch (moveType) {
    case "bid":
      return ai.makeBid(gameState);
    case "trump":
      return ai.selectTrumpSuit(gameState);
    case "play":
      return ai.playCard(gameState);
    default:
      throw new Error("Invalid move type");
  }
}
