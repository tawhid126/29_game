import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CardSuitType } from "@shared/schema";

interface TrumpSuitModalProps {
  isOpen: boolean;
  winningBid: number;
  onSelectTrump: (suit: CardSuitType) => void;
}

const suits: { suit: CardSuitType; symbol: string; color: string; name: string }[] = [
  { suit: "hearts", symbol: "♥", color: "text-red-600", name: "Hearts" },
  { suit: "diamonds", symbol: "♦", color: "text-red-600", name: "Diamonds" },
  { suit: "clubs", symbol: "♣", color: "text-gray-900", name: "Clubs" },
  { suit: "spades", symbol: "♠", color: "text-gray-900", name: "Spades" },
];

export function TrumpSuitModal({ isOpen, winningBid, onSelectTrump }: TrumpSuitModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-slate-800 rounded-xl border-2 border-yellow-500/50 p-8 max-w-md w-full mx-4"
        data-testid="modal-trump-selection"
      >
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold text-white mb-2">Choose Trump Suit</h3>
          <p className="text-white/70">
            Your bid: <span className="text-yellow-400 font-semibold">{winningBid}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {suits.map((suitData) => (
            <Button
              key={suitData.suit}
              variant="outline"
              className="bg-slate-700 hover:bg-slate-600 border-2 border-transparent hover:border-yellow-500 rounded-lg p-6 h-auto transition-all duration-200"
              onClick={() => onSelectTrump(suitData.suit)}
              data-testid={`button-trump-${suitData.suit}`}
            >
              <div className="text-center">
                <div className={`text-4xl mb-2 ${suitData.color}`}>
                  {suitData.symbol}
                </div>
                <div className="text-white font-medium">{suitData.name}</div>
              </div>
            </Button>
          ))}
        </div>

        <div className="text-center">
          <p className="text-sm text-white/60">
            Trump suit will remain hidden until revealed during play
          </p>
        </div>
      </motion.div>
    </div>
  );
}
