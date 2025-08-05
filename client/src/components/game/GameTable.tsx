import { motion, AnimatePresence } from "framer-motion";
import { GameCard } from "./GameCard";
import { GameStateType, PlayerType, CardType } from "@shared/schema";
import { cn } from "@/lib/utils";

interface GameTableProps {
  gameState: GameStateType;
  currentPlayerId: string;
  onPlayCard: (card: CardType) => void;
  onExitGame: () => void;
}

const suitSymbols = {
  hearts: "♥",
  diamonds: "♦", 
  clubs: "♣",
  spades: "♠"
};

const suitColors = {
  hearts: "text-red-600",
  diamonds: "text-red-600", 
  clubs: "text-gray-900",
  spades: "text-gray-900"
};

export function GameTable({ gameState, currentPlayerId, onPlayCard, onExitGame }: GameTableProps) {
  const currentPlayer = gameState.players.find(p => p.id === currentPlayerId);
  const isCurrentPlayerTurn = gameState.players[gameState.currentPlayer]?.id === currentPlayerId;
  
  // Arrange players by position (0=bottom/user, 1=top, 2=left, 3=right)
  const playersByPosition = gameState.players.reduce((acc, player) => {
    acc[player.position] = player;
    return acc;
  }, {} as Record<number, PlayerType>);

  const getPlayerName = (player: PlayerType) => {
    if (player.id === currentPlayerId) return "You";
    return player.name;
  };

  const getPlayerRole = (player: PlayerType) => {
    if (player.id === currentPlayerId) return "Human Player";
    if (player.team === currentPlayer?.team) return "AI • Partner";
    return "AI • Opponent";
  };

  const canPlayCard = (card: CardType) => {
    if (!isCurrentPlayerTurn) return false;
    if (gameState.status !== "playing") return false;
    
    // TODO: Implement follow suit validation
    return true;
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900">
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 via-transparent to-emerald-400/10"></div>
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(212, 175, 55, 0.15) 0%, transparent 40%),
              radial-gradient(circle at 80% 70%, rgba(16, 185, 129, 0.15) 0%, transparent 40%),
              radial-gradient(circle at 40% 80%, rgba(212, 175, 55, 0.1) 0%, transparent 50%)
            `
          }}
        />
        {/* Felt texture simulation */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3Ccircle cx='37' cy='37' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}
        />
      </div>

      {/* Game Info Panel */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="flex justify-between items-center">
          {/* Enhanced Game Status */}
          <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-lg rounded-xl p-4 border border-yellow-500/40 shadow-2xl">
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-xs text-white/60 uppercase">Round</div>
                <div className="font-bold text-white">{gameState.currentRound}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-white/60 uppercase">Trick</div>
                <div className="font-bold text-white">{gameState.currentTrick}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-white/60 uppercase">Bid</div>
                <div className="font-bold text-yellow-400">{gameState.winningBid || "-"}</div>
              </div>
            </div>
          </div>

          {/* Trump Suit Display */}
          <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg p-3 border border-yellow-500/50">
            <div className="flex items-center space-x-3">
              <span className="text-xs text-white/60 uppercase">Trump</span>
              <div className="w-8 h-8 flex items-center justify-center">
                {gameState.trumpRevealed && gameState.trump ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={cn("text-2xl", suitColors[gameState.trump])}
                  >
                    {suitSymbols[gameState.trump]}
                  </motion.div>
                ) : (
                  <div className="w-6 h-6 bg-yellow-400/20 rounded border-2 border-yellow-500/50 flex items-center justify-center">
                    <span className="text-xs text-yellow-400">?</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Exit Game */}
          <button 
            className="bg-red-600/80 hover:bg-red-700 text-white p-3 rounded-lg transition-colors"
            onClick={onExitGame}
            data-testid="button-exit-game"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
      </div>

      {/* Score Panel */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg p-4 border border-yellow-500/30">
          <div className="text-center">
            <div className="text-xs text-white/60 uppercase mb-2">Team Scores</div>
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-sm text-white/70">Team 1</div>
                <div className="font-bold text-xl text-white">
                  {gameState.gamePoints.team1 >= 0 ? '+' : ''}{gameState.gamePoints.team1}
                </div>
              </div>
              <div className="text-yellow-400">vs</div>
              <div className="text-center">
                <div className="text-sm text-white/70">Team 2</div>
                <div className="font-bold text-xl text-white">
                  {gameState.gamePoints.team2 >= 0 ? '+' : ''}{gameState.gamePoints.team2}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card Table Layout */}
      <div className="relative w-full h-screen flex items-center justify-center">
        
        {/* Top Player (Position 1) */}
        {playersByPosition[1] && (
          <div className="absolute top-24 left-1/2 transform -translate-x-1/2">
            <div className="text-center mb-4">
              <div className="bg-slate-800/60 rounded-lg px-3 py-1 border border-yellow-500/30">
                <span className="text-sm text-white font-medium">
                  {getPlayerName(playersByPosition[1])}
                </span>
                <div className="text-xs text-white/60">{getPlayerRole(playersByPosition[1])}</div>
              </div>
            </div>
            <div className="flex justify-center space-x-1">
              {playersByPosition[1].cards?.map((_, index) => (
                <GameCard
                  key={index}
                  isBack={true}
                  position="opponent"
                  rotation={Math.random() * 4 - 2}
                />
              ))}
            </div>
          </div>
        )}

        {/* Left Player (Position 2) */}
        {playersByPosition[2] && (
          <div className="absolute left-12 top-1/2 transform -translate-y-1/2">
            <div className="text-center mb-4 -rotate-90">
              <div className="bg-slate-800/60 rounded-lg px-3 py-1 border border-yellow-500/30">
                <span className="text-sm text-white font-medium">
                  {getPlayerName(playersByPosition[2])}
                </span>
                <div className="text-xs text-white/60">{getPlayerRole(playersByPosition[2])}</div>
              </div>
            </div>
            <div className="flex flex-col space-y-1">
              {playersByPosition[2].cards?.map((_, index) => (
                <GameCard
                  key={index}
                  isBack={true}
                  position="opponent"
                  rotation={90}
                />
              ))}
            </div>
          </div>
        )}

        {/* Right Player (Position 3) */}
        {playersByPosition[3] && (
          <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
            <div className="text-center mb-4 rotate-90">
              <div className="bg-slate-800/60 rounded-lg px-3 py-1 border border-yellow-500/30">
                <span className="text-sm text-white font-medium">
                  {getPlayerName(playersByPosition[3])}
                </span>
                <div className="text-xs text-white/60">{getPlayerRole(playersByPosition[3])}</div>
              </div>
            </div>
            <div className="flex flex-col space-y-1">
              {playersByPosition[3].cards?.map((_, index) => (
                <GameCard
                  key={index}
                  isBack={true}
                  position="opponent"
                  rotation={-90}
                />
              ))}
            </div>
          </div>
        )}

        {/* Center Play Area */}
        <div className="w-80 h-80 border-4 border-yellow-500/30 rounded-full relative flex items-center justify-center">
          {/* Table center decoration */}
          <div className="w-32 h-32 bg-yellow-400/10 rounded-full border-2 border-yellow-500/30 flex items-center justify-center">
            <i className="fas fa-diamond text-4xl text-yellow-400/50"></i>
          </div>

          {/* Played Cards in Current Trick */}
          <AnimatePresence>
            {gameState.currentTrickCards.map((playedCard, index) => {
              const player = gameState.players.find(p => p.id === playedCard.playerId);
              const position = player?.position || 0;
              
              // Position cards around the center based on player position
              const positions = {
                0: "absolute bottom-8 left-1/2 transform -translate-x-1/2", // Bottom
                1: "absolute top-8 left-1/2 transform -translate-x-1/2",    // Top  
                2: "absolute left-8 top-1/2 transform -translate-y-1/2",    // Left
                3: "absolute right-8 top-1/2 transform -translate-y-1/2"    // Right
              };

              return (
                <motion.div
                  key={playedCard.playerId}
                  className={positions[position as keyof typeof positions]}
                  initial={{ scale: 0, y: -50 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0 }}
                >
                  <GameCard
                    card={playedCard.card}
                    position="table"
                    rotation={position === 2 ? 90 : position === 3 ? -90 : 0}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Current Player's Hand (Bottom - Position 0) */}
        {currentPlayer && (
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
            <div className="text-center mb-4">
              <div className="bg-slate-800/60 rounded-lg px-3 py-1 border border-yellow-500/30">
                <span className="text-sm text-white font-medium">You</span>
                <div className="text-xs text-white/60">Human Player</div>
              </div>
            </div>
            
            <div className="flex justify-center space-x-2">
              {currentPlayer.cards?.map((card) => (
                <GameCard
                  key={card.id}
                  card={card}
                  position="hand"
                  isPlayable={canPlayCard(card)}
                  onClick={onPlayCard}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Turn Indicator */}
      {gameState.status === "playing" && (
        <div className="absolute bottom-4 right-4 z-10">
          <div className={cn(
            "bg-slate-800/80 backdrop-blur-sm rounded-lg p-3 border",
            isCurrentPlayerTurn ? "border-green-500" : "border-yellow-500/30"
          )}>
            <div className="text-center">
              <div className="text-xs text-white/60 uppercase">Current Turn</div>
              <div className="font-bold text-white">
                {getPlayerName(gameState.players[gameState.currentPlayer])}
              </div>
              {isCurrentPlayerTurn && (
                <div className="text-xs text-green-400 mt-1">Your turn!</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
