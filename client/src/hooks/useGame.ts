import { useState, useCallback, useEffect } from 'react';
import { GameStateType, CardType, CardSuitType } from '@shared/schema';
import { createSinglePlayerGame, processBid, setTrumpSuit, playCardToTrick } from '../../../shared/gameLogic';
import { getAIMove } from '../lib/aiPlayer';
import { useWebSocket } from './useWebSocket';
import { useToast } from './use-toast';

interface UseGameReturn {
  gameState: GameStateType | null;
  currentPlayerId: string;
  initializeGame: () => void;
  placeBid: (amount: number, passed?: boolean) => Promise<void>;
  selectTrump: (suit: CardSuitType) => Promise<void>;
  playCard: (card: CardType) => Promise<void>;
  isPlayerTurn: () => boolean;
  canPlayCard: (card: CardType) => boolean;
}

export function useGame(gameMode: "single" | "online" | "bluetooth", roomId?: string): UseGameReturn {
  const [gameState, setGameState] = useState<GameStateType | null>(null);
  const [currentPlayerId] = useState(() => `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const { sendMessage, lastMessage, isConnected } = useWebSocket(roomId);
  const { toast } = useToast();

  // Handle WebSocket messages for online games
  useEffect(() => {
    if (gameMode === "online" && lastMessage) {
      switch (lastMessage.type) {
        case 'game_state_update':
          if (lastMessage.gameState) {
            setGameState(lastMessage.gameState);
          }
          break;
        case 'game_started':
          if (lastMessage.gameState) {
            setGameState(lastMessage.gameState);
            toast({
              title: "Game Started",
              description: "All players have joined. The game has begun!"
            });
          }
          break;
        case 'player_joined':
          toast({
            title: "Player Joined",
            description: `${lastMessage.playerId} joined the game`
          });
          break;
        case 'player_left':
          toast({
            title: "Player Left",
            description: `${lastMessage.playerId} left the game`,
            variant: "destructive"
          });
          break;
        case 'error':
          toast({
            title: "Game Error",
            description: lastMessage.message || "An error occurred",
            variant: "destructive"
          });
          break;
      }
    }
  }, [lastMessage, gameMode, toast]);

  const initializeGame = useCallback(() => {
    if (gameMode === "single") {
      const newGame = createSinglePlayerGame();
      // Set the human player ID
      newGame.players[0].id = currentPlayerId;
      setGameState(newGame);
    } else if (gameMode === "online" && roomId) {
      // For online games, the game state will be received via WebSocket
      sendMessage({
        type: 'join_room',
        data: {
          roomId,
          playerId: currentPlayerId
        }
      });
    }
  }, [gameMode, roomId, currentPlayerId, sendMessage]);

  const placeBid = useCallback(async (amount: number, passed: boolean = false) => {
    if (!gameState) return;

    if (gameMode === "single") {
      // Process human player's bid
      let newState = processBid(gameState, currentPlayerId, amount, passed);
      setGameState(newState);

      // Process AI bids
      while (newState.status === "bidding" && newState.bids.length < 4) {
        const currentPlayer = newState.players[newState.currentPlayer];
        if (!currentPlayer.isHuman) {
          const aiMove = await getAIMove(newState, currentPlayer.id, "bid");
          newState = processBid(newState, currentPlayer.id, aiMove.amount, aiMove.passed);
          setGameState(newState);
        } else {
          break; // Wait for human player
        }
      }

      // If bidding is complete and AI won, select trump
      if (newState.status === "trump_selection" && newState.winningBidder !== currentPlayerId) {
        const trumpSuit = await getAIMove(newState, newState.winningBidder!, "trump");
        newState = setTrumpSuit(newState, trumpSuit);
        setGameState(newState);
      }
    } else if (gameMode === "online") {
      sendMessage({
        type: 'place_bid',
        data: {
          roomId,
          playerId: currentPlayerId,
          bidAmount: amount,
          passed
        }
      });
    }
  }, [gameState, gameMode, currentPlayerId, roomId, sendMessage]);

  const selectTrump = useCallback(async (suit: CardSuitType) => {
    if (!gameState) return;

    if (gameMode === "single") {
      const newState = setTrumpSuit(gameState, suit);
      setGameState(newState);
    } else if (gameMode === "online") {
      sendMessage({
        type: 'select_trump',
        data: {
          roomId,
          playerId: currentPlayerId,
          trump: suit
        }
      });
    }
  }, [gameState, gameMode, currentPlayerId, roomId, sendMessage]);

  const playCard = useCallback(async (card: CardType) => {
    if (!gameState) return;

    if (gameMode === "single") {
      let newState = playCardToTrick(gameState, currentPlayerId, card);
      setGameState(newState);

      // Process AI moves
      while (newState.status === "playing" && newState.currentTrickCards.length < 4) {
        const currentPlayer = newState.players[newState.currentPlayer];
        if (!currentPlayer.isHuman) {
          const aiCard = await getAIMove(newState, currentPlayer.id, "play");
          newState = playCardToTrick(newState, currentPlayer.id, aiCard);
          setGameState(newState);
        } else {
          break; // Wait for human player
        }
      }
    } else if (gameMode === "online") {
      sendMessage({
        type: 'play_card',
        data: {
          roomId,
          playerId: currentPlayerId,
          card
        }
      });
    }
  }, [gameState, gameMode, currentPlayerId, roomId, sendMessage]);

  const isPlayerTurn = useCallback(() => {
    if (!gameState) return false;
    return gameState.players[gameState.currentPlayer]?.id === currentPlayerId;
  }, [gameState, currentPlayerId]);

  const canPlayCard = useCallback((card: CardType) => {
    if (!gameState || !isPlayerTurn()) return false;
    if (gameState.status !== "playing") return false;

    const currentPlayer = gameState.players.find(p => p.id === currentPlayerId);
    if (!currentPlayer) return false;

    // Check if player has the card
    const hasCard = currentPlayer.cards.some(c => c.id === card.id);
    if (!hasCard) return false;

    // TODO: Implement follow suit validation
    const leadSuit = gameState.currentTrickCards.length > 0 ? gameState.currentTrickCards[0].card.suit : null;
    if (leadSuit) {
      const suitCards = currentPlayer.cards.filter(c => c.suit === leadSuit);
      if (suitCards.length > 0 && card.suit !== leadSuit) {
        return false; // Must follow suit
      }
    }

    return true;
  }, [gameState, currentPlayerId, isPlayerTurn]);

  return {
    gameState,
    currentPlayerId,
    initializeGame,
    placeBid,
    selectTrump,
    playCard,
    isPlayerTurn,
    canPlayCard
  };
}
