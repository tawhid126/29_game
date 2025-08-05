import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Card } from "@/shared/schema";

interface GameCardProps {
  card: Card;
  isPlayable?: boolean;
  onPlay?: () => void;
  className?: string;
  isBackCard?: boolean;
}

export function GameCard({ card, isPlayable = false, onPlay, className, isBackCard = false }: GameCardProps) {
  const suitColors = {
    hearts: "text-red-500",
    diamonds: "text-red-500", 
    clubs: "text-black",
    spades: "text-black"
  };

  const suitSymbols = {
    hearts: "♥",
    diamonds: "♦",
    clubs: "♣",
    spades: "♠"
  };

  const getRankDisplay = (rank: string) => {
    switch (rank) {
      case 'A': return 'A';
      case 'K': return 'K';
      case 'Q': return 'Q';
      case 'J': return 'J';
      case '10': return '10';
      default: return rank;
    }
  };

  if (isBackCard) {
    return (
      <div
        className={cn(
          "w-16 h-24 bg-gradient-to-br from-red-800 to-red-900 border-2 border-red-700 rounded-lg shadow-lg flex items-center justify-center cursor-default",
          className
        )}
      >
        <div className="w-10 h-10 border-2 border-red-300 rounded-full flex items-center justify-center">
          <div className="w-6 h-6 bg-red-300 rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={isPlayable ? { scale: 1.05, y: -8 } : {}}
      whileTap={isPlayable ? { scale: 0.95 } : {}}
      className={cn(
        "relative w-16 h-24 bg-white border-2 border-gray-300 rounded-lg shadow-lg cursor-pointer flex flex-col transition-all duration-200",
        isPlayable && "hover:shadow-2xl hover:border-yellow-400",
        !isPlayable && "cursor-default",
        className
      )}
      onClick={isPlayable ? onPlay : undefined}
      data-testid={`card-${card.suit}-${card.rank}`}
    >
      {/* Card Content */}
      <div className="flex-1 flex flex-col justify-between p-1">
        {/* Top left corner */}
        <div className="text-left">
          <div className={cn("text-sm font-bold leading-none", suitColors[card.suit])}>
            {getRankDisplay(card.rank)}
          </div>
          <div className={cn("text-xs leading-none", suitColors[card.suit])}>
            {suitSymbols[card.suit]}
          </div>
        </div>

        {/* Center symbol */}
        <div className="text-center">
          <div className={cn("text-2xl", suitColors[card.suit])}>
            {suitSymbols[card.suit]}
          </div>
        </div>

        {/* Bottom right corner (upside down) */}
        <div className="text-right transform rotate-180">
          <div className={cn("text-sm font-bold leading-none", suitColors[card.suit])}>
            {getRankDisplay(card.rank)}
          </div>
          <div className={cn("text-xs leading-none", suitColors[card.suit])}>
            {suitSymbols[card.suit]}
          </div>
        </div>
      </div>

      {/* Playable indicator */}
      {isPlayable && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-yellow-400/20 rounded-lg border-2 border-yellow-400 pointer-events-none"
        />
      )}
    </motion.div>
  );
}