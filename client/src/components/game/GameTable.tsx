import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { GameCard } from "./GameCard";
import type { GameState, Card } from "@/shared/schema";

interface GameTableProps {
  gameState: GameState;
  onPlayCard: (card: Card) => void;
  onExitGame: () => void;
}

export function GameTable({ gameState, onPlayCard, onExitGame }: GameTableProps) {
  const canPlayCard = (card: Card): boolean => {
    if (gameState.currentPlayer !== 0) return false;
    if (gameState.status !== "playing") return false;
    
    // TODO: Implement follow suit validation
    return true;
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #8B4513 0%, #D2B48C 25%, #CD853F 50%, #A0522D 75%, #8B4513 100%)'
    }}>
      {/* Wooden table background with realistic wood grain */}
      <div className="absolute inset-0">
        <div 
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `
              repeating-linear-gradient(
                90deg,
                transparent,
                transparent 1px,
                rgba(139, 69, 19, 0.1) 1px,
                rgba(139, 69, 19, 0.1) 3px
              ),
              repeating-linear-gradient(
                0deg,
                transparent,
                transparent 1px,
                rgba(160, 82, 45, 0.05) 1px,
                rgba(160, 82, 45, 0.05) 2px
              ),
              radial-gradient(ellipse at center, rgba(210, 180, 140, 0.3) 0%, rgba(139, 69, 19, 0.2) 70%)
            `
          }}
        />
      </div>
      
      {/* Main gaming table surface */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div 
          className="relative w-[900px] h-[600px] rounded-full shadow-2xl"
          style={{
            background: 'radial-gradient(ellipse at center, #CD853F 0%, #A0522D 50%, #8B4513 100%)',
            boxShadow: 'inset 0 0 100px rgba(0,0,0,0.3), 0 20px 50px rgba(0,0,0,0.5)'
          }}
        >
          {/* Table edge highlight */}
          <div 
            className="absolute inset-0 rounded-full"
            style={{
              background: 'linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%)',
              boxShadow: 'inset 0 0 20px rgba(0,0,0,0.2)'
            }}
          />
        </div>
      </div>

      {/* Game Header */}
      <div className="absolute top-4 left-4 right-4 z-20">
        <div className="flex justify-between items-center">
          {/* Game Status Panel */}
          <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-yellow-600/50">
            <div className="flex items-center space-x-4 text-white">
              <div className="text-yellow-400 font-bold text-lg">Feel Like Real</div>
            </div>
          </div>

          {/* Our Points */}
          <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-yellow-600/50">
            <div className="text-white text-center">
              <div className="text-yellow-400 font-bold">Our Point: {gameState.gamePoints.team1}</div>
            </div>
          </div>

          {/* Exit Game */}
          <button 
            className="bg-black/70 hover:bg-black/80 text-white p-3 rounded-lg transition-colors border border-gray-600"
            onClick={onExitGame}
            data-testid="button-exit-game"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
      </div>

      {/* Player Positions */}
      <div className="absolute inset-0 z-15">
        
        {/* North Player */}
        <div className="absolute top-16 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-gray-300 border-4 border-gray-600 flex items-center justify-center mb-2 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-gray-400 flex items-center justify-center">
              <span className="text-gray-700 font-bold text-sm">AI</span>
            </div>
          </div>
          <div className="bg-black/60 px-3 py-1 rounded-full">
            <span className="text-white text-sm font-medium">North</span>
          </div>
          {/* North player cards (face down) */}
          <div className="flex space-x-1 mt-2">
            {Array.from({ length: Math.min(gameState.players[1]?.hand?.length || 8, 8) }, (_, i) => (
              <GameCard
                key={i}
                card={{ suit: 'hearts', rank: 'A' }}
                isBackCard={true}
                className="w-8 h-12 transform"
                style={{ transform: `rotate(${(i-4)*2}deg)` }}
              />
            ))}
          </div>
        </div>

        {/* West Player */}
        <div className="absolute left-16 top-1/2 transform -translate-y-1/2 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-gray-300 border-4 border-gray-600 flex items-center justify-center mb-2 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-gray-400 flex items-center justify-center">
              <span className="text-gray-700 font-bold text-sm">AI</span>
            </div>
          </div>
          <div className="bg-black/60 px-3 py-1 rounded-full">
            <span className="text-white text-sm font-medium">West</span>
          </div>
          {/* West player cards (vertical) */}
          <div className="flex flex-col space-y-1 mt-2">
            {Array.from({ length: Math.min(gameState.players[2]?.hand?.length || 8, 8) }, (_, i) => (
              <GameCard
                key={i}
                card={{ suit: 'hearts', rank: 'A' }}
                isBackCard={true}
                className="w-12 h-8 transform rotate-90"
              />
            ))}
          </div>
        </div>

        {/* East Player */}
        <div className="absolute right-16 top-1/2 transform -translate-y-1/2 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-gray-300 border-4 border-gray-600 flex items-center justify-center mb-2 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-gray-400 flex items-center justify-center">
              <span className="text-gray-700 font-bold text-sm">AI</span>
            </div>
          </div>
          <div className="bg-black/60 px-3 py-1 rounded-full">
            <span className="text-white text-sm font-medium">Your Team</span>
          </div>
          {/* East player cards (vertical) */}
          <div className="flex flex-col space-y-1 mt-2">
            {Array.from({ length: Math.min(gameState.players[3]?.hand?.length || 8, 8) }, (_, i) => (
              <GameCard
                key={i}
                card={{ suit: 'hearts', rank: 'A' }}
                isBackCard={true}
                className="w-12 h-8 transform -rotate-90"
              />
            ))}
          </div>
        </div>

        {/* South Player (Human) */}
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
          <div className="bg-black/60 px-3 py-1 rounded-full mb-2">
            <span className="text-white text-sm font-medium">South</span>
          </div>
          <div className="w-16 h-16 rounded-full bg-gray-300 border-4 border-gray-600 flex items-center justify-center shadow-lg">
            <div className="w-12 h-12 rounded-full bg-blue-400 flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
          </div>
        </div>
      </div>

      {/* Player Hand (Bottom) */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
        <div className="flex space-x-2">
          {gameState.players[0]?.hand.map((card, index) => (
            <GameCard
              key={`${card.suit}-${card.rank}`}
              card={card}
              isPlayable={canPlayCard(card)}
              onPlay={() => onPlayCard(card)}
              className="transform hover:scale-110 hover:-translate-y-4 transition-all duration-200"
              data-testid={`card-${card.suit}-${card.rank}`}
            />
          ))}
        </div>
      </div>

      {/* Center Area - Played Cards */}
      <div className="absolute inset-0 flex items-center justify-center z-15">
        <div className="relative">
          {/* Trump card display */}
          <div className="absolute -top-20 left-1/2 transform -translate-x-1/2">
            <div className="text-center">
              <div className="text-white text-sm mb-2">Trump</div>
              {gameState.trumpRevealed && gameState.trump ? (
                <GameCard
                  card={{ suit: gameState.trump, rank: 'J' }}
                  isPlayable={false}
                  className="transform scale-75"
                />
              ) : (
                <div className="w-16 h-24 bg-red-800 border border-red-900 rounded shadow-md flex items-center justify-center">
                  <span className="text-white text-xs">?</span>
                </div>
              )}
            </div>
          </div>

          {/* Current trick cards */}
          <div className="relative w-32 h-32">
            {gameState.currentTrickCards.map((trickCard, index) => {
              const positions = [
                { top: '-60px', left: '50%', transform: 'translateX(-50%)' }, // North
                { top: '50%', left: '-60px', transform: 'translateY(-50%)' }, // West  
                { top: '50%', right: '-60px', transform: 'translateY(-50%)' }, // East
                { bottom: '-60px', left: '50%', transform: 'translateX(-50%)' } // South
              ];
              
              return (
                <motion.div
                  key={`trick-${index}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute"
                  style={positions[trickCard.playedBy] || positions[0]}
                >
                  <GameCard
                    card={trickCard.card}
                    isPlayable={false}
                    className="pointer-events-none transform scale-90"
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {gameState.status === "bidding" && gameState.currentPlayer === 0 && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border-2 border-yellow-500/60 p-8 max-w-lg w-full mx-4 shadow-2xl"
            >
              <div className="text-center">
                <h3 className="text-3xl font-bold text-white mb-4">Place Your Bid</h3>
                <p className="text-white/80 mb-6">Minimum bid: {gameState.minBid || 16}</p>
                <div className="flex space-x-4">
                  <button 
                    className="flex-1 bg-red-600/20 hover:bg-red-600/40 text-red-300 border-red-500/50 py-3 px-6 rounded-lg"
                    onClick={() => {/* Handle pass */}}
                  >
                    Pass
                  </button>
                  <button 
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg"
                    onClick={() => {/* Handle bid */}}
                  >
                    Bid
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}