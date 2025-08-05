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
    hand: "w-16 h-22",
    table: "w-14 h-20", 
    opponent: "w-12 h-16"
  };

  return (
    <motion.div
      className={cn(
        cardVariants[position],
        "relative rounded-lg border-2 shadow-lg cursor-pointer select-none",
        isBack 
          ? "bg-gradient-to-br from-blue-800 to-blue-900 border-blue-700" 
          : "bg-white border-gray-300",
        isPlayable && "hover:transform hover:-translate-y-2 transition-transform duration-200",
        isSelected && "transform -translate-y-3 ring-2 ring-yellow-400",
        !isPlayable && !isBack && "cursor-default",
        className
      )}
      style={{ 
        transform: `rotate(${rotation}deg)` 
      }}
      onClick={handleClick}
      whileHover={isPlayable ? { scale: 1.05 } : {}}
      whileTap={isPlayable ? { scale: 0.95 } : {}}
      data-testid={card ? `card-${card.suit}-${card.rank}` : "card-back"}
    >
      {isBack ? (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <i className="fas fa-diamond text-white text-sm"></i>
          </div>
        </div>
      ) : card ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-1">
          <div className={cn("text-2xl", suitColors[card.suit])}>
            {suitSymbols[card.suit]}
          </div>
          <div className="text-lg font-bold text-gray-800 leading-none">
            {card.rank}
          </div>
        </div>
      ) : (
        <div className="w-full h-full bg-gray-200 border-2 border-dashed border-gray-400 rounded-lg"></div>
      )}
    </motion.div>
  );
}
