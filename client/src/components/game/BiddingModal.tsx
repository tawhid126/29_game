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
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-slate-800 rounded-xl border-2 border-yellow-500/50 p-8 max-w-md w-full mx-4"
        data-testid="modal-bidding"
      >
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold text-white mb-2">Place Your Bid</h3>
          <p className="text-white/70">
            Minimum bid: <span className="text-yellow-400 font-semibold">{minBid}</span>
          </p>
          <p className="text-white/70">
            Current highest: <span className="text-yellow-400 font-semibold">{currentBid || "None"}</span>
          </p>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12 bg-slate-700 hover:bg-slate-600 border-slate-600"
              onClick={decreaseBid}
              disabled={selectedBid <= Math.max(minBid, currentBid + 1)}
              data-testid="button-decrease-bid"
            >
              <i className="fas fa-minus text-white"></i>
            </Button>
            
            <div className="text-4xl font-bold text-yellow-400 min-w-[80px] text-center">
              {selectedBid}
            </div>
            
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12 bg-slate-700 hover:bg-slate-600 border-slate-600"
              onClick={increaseBid}
              disabled={selectedBid >= maxBid}
              data-testid="button-increase-bid"
            >
              <i className="fas fa-plus text-white"></i>
            </Button>
          </div>
          
          <div className="w-full bg-slate-700 rounded-lg h-2">
            <div 
              className="bg-yellow-400 h-2 rounded-lg transition-all duration-300"
              style={{ width: `${bidProgress}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-white/60 mt-1">
            <span>{minBid}</span>
            <span>{maxBid}</span>
          </div>
        </div>

        <div className="flex space-x-4">
          <Button
            variant="outline"
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
            onClick={onPass}
            data-testid="button-pass-bid"
          >
            Pass
          </Button>
          <Button
            className="flex-1 bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-semibold"
            onClick={handleConfirmBid}
            data-testid="button-confirm-bid"
          >
            Bid {selectedBid}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
