import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { GameTable } from "@/components/game/GameTable";
import { BiddingModal } from "@/components/game/BiddingModal";
import { TrumpSuitModal } from "@/components/game/TrumpSuitModal";
import { GameResultModal } from "@/components/game/GameResultModal";
import { useGame } from "@/hooks/useGame";
import { useWebSocket } from "@/hooks/useWebSocket";
import { CardType, CardSuitType } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface GameProps {
  gameMode: "single" | "online" | "bluetooth";
  roomId?: string;
}

export function Game({ gameMode, roomId }: GameProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showBiddingModal, setShowBiddingModal] = useState(false);
  const [showTrumpModal, setShowTrumpModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState<"win" | "lose" | "draw">("win");

  const {
    gameState,
    currentPlayerId,
    initializeGame,
    placeBid,
    selectTrump,
    playCard,
    isPlayerTurn,
    canPlayCard
  } = useGame(gameMode, roomId);

  const { sendMessage, isConnected } = useWebSocket(roomId);

  useEffect(() => {
    if (gameMode === "single") {
      initializeGame();
    }
  }, [gameMode, initializeGame]);

  useEffect(() => {
    if (!gameState) return;

    // Show appropriate modals based on game state
    if (gameState.status === "bidding" && isPlayerTurn()) {
      setShowBiddingModal(true);
    } else {
      setShowBiddingModal(false);
    }

    if (gameState.status === "trump_selection" && gameState.winningBidder === currentPlayerId) {
      setShowTrumpModal(true);
    } else {
      setShowTrumpModal(false);
    }

    // Check for game end
    if (gameState.status === "finished") {
      const playerTeam = gameState.players.find(p => p.id === currentPlayerId)?.team;
      if (playerTeam) {
        const playerScore = playerTeam === 1 ? gameState.gamePoints.team1 : gameState.gamePoints.team2;
        const opponentScore = playerTeam === 1 ? gameState.gamePoints.team2 : gameState.gamePoints.team1;
        
        if (playerScore >= 6) {
          setGameResult("win");
        } else if (opponentScore >= 6) {
          setGameResult("lose");
        } else {
          setGameResult("draw");
        }
        setShowResultModal(true);
      }
    }
  }, [gameState, isPlayerTurn, currentPlayerId]);

  const handlePlayCard = async (card: CardType) => {
    if (!canPlayCard(card)) {
      toast({
        title: "Invalid Move",
        description: "You cannot play this card right now.",
        variant: "destructive"
      });
      return;
    }

    try {
      await playCard(card);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to play card. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handlePlaceBid = async (amount: number) => {
    try {
      await placeBid(amount);
      setShowBiddingModal(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to place bid. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handlePassBid = async () => {
    try {
      await placeBid(0, true);
      setShowBiddingModal(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to pass bid. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleSelectTrump = async (suit: CardSuitType) => {
    try {
      await selectTrump(suit);
      setShowTrumpModal(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to select trump suit. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleExitGame = () => {
    setLocation("/");
  };

  const handlePlayAgain = () => {
    setShowResultModal(false);
    if (gameMode === "single") {
      initializeGame();
    } else {
      // For online games, we might need to create a new room or rematch
      handleExitGame();
    }
  };

  const handleBackToMenu = () => {
    setShowResultModal(false);
    handleExitGame();
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p className="text-white">Loading game...</p>
        </div>
      </div>
    );
  }

  const currentBid = gameState.bids.length > 0 ? Math.max(...gameState.bids.map((b: any) => b.amount)) : 0;
  const minBid = Math.max(15, currentBid + 1);

  return (
    <>
      <GameTable
        gameState={gameState}
        currentPlayerId={currentPlayerId}
        onPlayCard={handlePlayCard}
        onExitGame={handleExitGame}
      />

      <BiddingModal
        isOpen={showBiddingModal}
        currentBid={currentBid}
        minBid={minBid}
        maxBid={28}
        playerName="You"
        onBid={handlePlaceBid}
        onPass={handlePassBid}
      />

      <TrumpSuitModal
        isOpen={showTrumpModal}
        winningBid={gameState.winningBid}
        onSelectTrump={handleSelectTrump}
      />

      <GameResultModal
        isOpen={showResultModal}
        result={gameResult}
        finalScores={{
          team1: gameState.gamePoints.team1,
          team2: gameState.gamePoints.team2
        }}
        coinsEarned={gameResult === "win" ? 250 : gameResult === "draw" ? 50 : -50}
        onPlayAgain={handlePlayAgain}
        onBackToMenu={handleBackToMenu}
      />
    </>
  );
}
