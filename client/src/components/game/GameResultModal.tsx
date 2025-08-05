import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface GameResultModalProps {
  isOpen: boolean;
  result: "win" | "lose" | "draw";
  finalScores: {
    team1: number;
    team2: number;
  };
  coinsEarned: number;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export function GameResultModal({ 
  isOpen, 
  result, 
  finalScores, 
  coinsEarned, 
  onPlayAgain, 
  onBackToMenu 
}: GameResultModalProps) {
  if (!isOpen) return null;

  const getResultIcon = () => {
    switch (result) {
      case "win":
        return "fas fa-trophy";
      case "lose":
        return "fas fa-times-circle";
      case "draw":
        return "fas fa-handshake";
      default:
        return "fas fa-question";
    }
  };

  const getResultTitle = () => {
    switch (result) {
      case "win":
        return "Victory!";
      case "lose":
        return "Defeat";
      case "draw":
        return "Draw";
      default:
        return "Game Over";
    }
  };

  const getResultMessage = () => {
    switch (result) {
      case "win":
        return "Your team reached +6 game points";
      case "lose":
        return "Opponents reached +6 game points";
      case "draw":
        return "Game ended in a draw";
      default:
        return "Game has ended";
    }
  };

  const getResultColor = () => {
    switch (result) {
      case "win":
        return "text-yellow-400";
      case "lose":
        return "text-red-500";
      case "draw":
        return "text-blue-400";
      default:
        return "text-gray-400";
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-slate-800 rounded-xl border-2 border-yellow-500/50 p-8 max-w-lg w-full mx-4"
        data-testid="modal-game-result"
      >
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-yellow-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className={`${getResultIcon()} text-4xl ${getResultColor()}`}></i>
          </div>
          <h3 className="text-3xl font-bold text-white mb-2">{getResultTitle()}</h3>
          <p className="text-white/70">{getResultMessage()}</p>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-6 mb-6">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-white">{finalScores.team1 >= 0 ? '+' : ''}{finalScores.team1}</div>
              <div className="text-sm text-white/60">Your Team</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{finalScores.team2 >= 0 ? '+' : ''}{finalScores.team2}</div>
              <div className="text-sm text-white/60">Opponents</div>
            </div>
          </div>
        </div>

        <div className="bg-slate-700/30 rounded-lg p-4 mb-6">
          <div className="text-center">
            <div className="text-sm text-white/60 mb-2">Coins Earned</div>
            <div className="text-2xl font-bold text-yellow-400">
              {coinsEarned >= 0 ? '+' : ''}{coinsEarned}
            </div>
          </div>
        </div>

        <div className="flex space-x-4">
          <Button
            variant="outline"
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
            onClick={onBackToMenu}
            data-testid="button-back-to-menu"
          >
            Main Menu
          </Button>
          <Button
            className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            onClick={onPlayAgain}
            data-testid="button-play-again"
          >
            Play Again
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
