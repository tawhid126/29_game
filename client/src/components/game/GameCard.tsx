import { motion } from "framer-motion";
import { CardType } from "@shared/schema";
import { cn } from "@/lib/utils";

interface GameCardProps {
  card?: CardType;
  isBack?: boolean;
  isPlayable?: boolean;
  isSelected?: boolean;
  position?: "hand" | "table" | "opponent";
  rotation?: number;
  onClick?: (card: CardType) => void;
  className?: string;
}

const suitColors = {
  hearts: "text-red-600",
  diamonds: "text-red-600", 
  clubs: "text-gray-900",
  spades: "text-gray-900"
};

const suitSymbols = {
  hearts: "♥",
  diamonds: "♦", 
  clubs: "♣",
  spades: "♠"
};

export function GameCard({ 
  card, 
  isBack = false, 
  isPlayable = false,
  isSelected = false,
  position = "hand",
  rotation = 0,
  onClick,
  className 
}: GameCardProps) {
  const handleClick = () => {
    if (card && isPlayable && onClick) {
      onClick(card);
    }
  };

  const cardVariants = {
    hand: "w-20 h-28",
    table: "w-16 h-24", 
    opponent: "w-14 h-20"
  };

  return (
    <motion.div
      className={cn(
        cardVariants[position],
        "relative rounded-xl border-2 cursor-pointer select-none",
        isBack 
          ? "bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 border-slate-600 shadow-xl" 
          : "bg-gradient-to-br from-white to-gray-50 border-gray-200 shadow-2xl",
        isPlayable && "hover:shadow-2xl hover:border-yellow-400/50 transition-all duration-300",
        isSelected && "transform -translate-y-4 ring-4 ring-yellow-400/80 shadow-2xl border-yellow-400",
        !isPlayable && !isBack && "cursor-default",
        className
      )}
      style={{ 
        transform: `rotate(${rotation}deg)` 
      }}
      onClick={handleClick}
      whileHover={isPlayable ? { y: -8, scale: 1.05 } : {}}
      whileTap={isPlayable ? { scale: 0.95 } : {}}
      data-testid={card ? `card-${card.suit}-${card.rank}` : "card-back"}
    >
      {isBack ? (
        <div className="w-full h-full flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20"></div>
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">29</span>
          </div>
          <div className="absolute inset-2 border-2 border-blue-400/30 rounded-lg"></div>
        </div>
      ) : card ? (
        <div className="w-full h-full flex flex-col items-center justify-between p-2 relative">
          {/* Top left rank and suit */}
          <div className="flex flex-col items-center">
            <div className={cn("text-lg font-bold leading-none", suitColors[card.suit])}>
              {card.rank}
            </div>
            <div className={cn("text-xl", suitColors[card.suit])}>
              {suitSymbols[card.suit]}
            </div>
          </div>
          
          {/* Center symbol */}
          <div className={cn("text-4xl", suitColors[card.suit])}>
            {suitSymbols[card.suit]}
          </div>
          
          {/* Bottom right rank and suit (flipped) */}
          <div className="flex flex-col items-center transform rotate-180">
            <div className={cn("text-lg font-bold leading-none", suitColors[card.suit])}>
              {card.rank}
            </div>
            <div className={cn("text-xl", suitColors[card.suit])}>
              {suitSymbols[card.suit]}
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full h-full bg-gray-200 border-2 border-dashed border-gray-400 rounded-lg"></div>
      )}
    </motion.div>
  );
}
