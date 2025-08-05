import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BiddingModalProps {
  isOpen: boolean;
  currentBid: number;
  minBid: number;
  maxBid: number;
  playerName: string;
  onBid: (amount: number) => void;
  onPass: () => void;
}

export function BiddingModal({ 
  isOpen, 
  currentBid, 
  minBid, 
  maxBid, 
  playerName,
  onBid, 
  onPass 
}: BiddingModalProps) {
  const [selectedBid, setSelectedBid] = useState(Math.max(minBid, currentBid + 1));

  if (!isOpen) return null;

  const increaseBid = () => {
    setSelectedBid(prev => Math.min(maxBid, prev + 1));
  };

  const decreaseBid = () => {
    setSelectedBid(prev => Math.max(Math.max(minBid, currentBid + 1), prev - 1));
  };

  const handleConfirmBid = () => {
    onBid(selectedBid);
  };

  const bidProgress = ((selectedBid - minBid) / (maxBid - minBid)) * 100;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: -50 }}
        className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 rounded-2xl border-2 border-yellow-500/60 p-8 max-w-lg w-full mx-4 shadow-2xl"
        data-testid="modal-bidding"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.h3 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl font-bold text-white mb-4 flex items-center justify-center gap-3"
          >
            <span className="text-4xl">🎯</span>
            Place Your Bid
          </motion.h3>
          
          <div className="bg-slate-700/50 rounded-lg p-4 space-y-2">
            <p className="text-white/80">
              Minimum bid: <span className="text-yellow-400 font-bold text-lg">{minBid}</span>
            </p>
            <p className="text-white/80">
              Current highest: <span className="text-green-400 font-bold text-lg">{currentBid || "None"}</span>
            </p>
          </div>
        </div>

        {/* Bid Selector */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-6 mb-6">
            <Button
              variant="outline"
              size="icon"
              className="w-14 h-14 bg-slate-700/80 hover:bg-slate-600 border-slate-500 hover:border-yellow-400/50 transition-all duration-200"
              onClick={decreaseBid}
              disabled={selectedBid <= Math.max(minBid, currentBid + 1)}
              data-testid="button-decrease-bid"
            >
              <i className="fas fa-minus text-white text-lg"></i>
            </Button>
            
            <motion.div 
              key={selectedBid}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-slate-900 text-5xl font-bold min-w-[120px] h-20 flex items-center justify-center rounded-xl shadow-lg border-4 border-yellow-300"
            >
              {selectedBid}
            </motion.div>
            
            <Button
              variant="outline"
              size="icon"
              className="w-14 h-14 bg-slate-700/80 hover:bg-slate-600 border-slate-500 hover:border-yellow-400/50 transition-all duration-200"
              onClick={increaseBid}
              disabled={selectedBid >= maxBid}
              data-testid="button-increase-bid"
            >
              <i className="fas fa-plus text-white text-lg"></i>
            </Button>
          </div>
          
          {/* Progress Bar */}
          <div className="relative">
            <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
              <motion.div 
                className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-3 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${bidProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <div className="flex justify-between text-sm text-white/60 mt-2">
              <span>{minBid}</span>
              <span className="text-yellow-400 font-semibold">{selectedBid}</span>
              <span>{maxBid}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <motion.div 
          className="flex space-x-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            variant="outline"
            className="flex-1 bg-red-600/20 hover:bg-red-600/40 text-red-300 border-red-500/50 hover:border-red-400 transition-all duration-200"
            onClick={onPass}
            data-testid="button-pass-bid"
          >
            <i className="fas fa-times mr-2"></i>
            Pass
          </Button>
          <Button
            className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-bold shadow-lg transform hover:scale-105 transition-all duration-200"
            onClick={handleConfirmBid}
            data-testid="button-confirm-bid"
          >
            <i className="fas fa-check mr-2"></i>
            Bid {selectedBid}
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
