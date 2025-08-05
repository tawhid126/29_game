import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TutorialModal } from "@/components/game/TutorialModal";

interface GameModeSelectorProps {
  onStartSinglePlayer: () => void;
  onStartOnlineGame: () => void;
  onStartBluetoothGame: () => void;
}

export function GameModeSelector({ 
  onStartSinglePlayer, 
  onStartOnlineGame, 
  onStartBluetoothGame 
}: GameModeSelectorProps) {
  const [showTutorial, setShowTutorial] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-800/20 to-slate-800 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, rgba(212, 175, 55, 0.1) 0%, transparent 50%), 
                             radial-gradient(circle at 75% 75%, rgba(212, 175, 55, 0.1) 0%, transparent 50%)`
          }}
        ></div>
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Choose Your Game Mode
          </h2>
          <p className="text-xl text-white/80">
            Master the traditional 29 card game from South Asia
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Single Player Mode */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-yellow-500/30 p-6 hover:border-yellow-500/60 transition-all duration-300 cursor-pointer group"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-400/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-yellow-400/30 transition-colors">
                <i className="fas fa-robot text-3xl text-yellow-400"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Single Player</h3>
              <p className="text-white/70 mb-6">Play against smart AI opponents and master your skills</p>
              
              <div className="space-y-2 text-sm text-white/60 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>3 AI Opponents</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>Offline Play</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>Practice Mode</span>
                </div>
              </div>
              
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
                onClick={onStartSinglePlayer}
                data-testid="button-start-single-player"
              >
                Start Game
              </Button>
            </div>
          </motion.div>

          {/* Online Multiplayer */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-yellow-500/30 p-6 hover:border-yellow-500/60 transition-all duration-300 cursor-pointer group"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-400/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-yellow-400/30 transition-colors">
                <i className="fas fa-globe text-3xl text-yellow-400"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Online Multiplayer</h3>
              <p className="text-white/70 mb-6">Challenge players from around the world</p>
              
              <div className="space-y-2 text-sm text-white/60 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>Real Players</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>Competitive Play</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>Leaderboards</span>
                </div>
              </div>
              
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
                onClick={onStartOnlineGame}
                data-testid="button-start-online-game"
              >
                Find Players
              </Button>
            </div>
          </motion.div>

          {/* Bluetooth Multiplayer */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-yellow-500/30 p-6 hover:border-yellow-500/60 transition-all duration-300 cursor-pointer group"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-400/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-yellow-400/30 transition-colors">
                <i className="fab fa-bluetooth text-3xl text-yellow-400"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Bluetooth</h3>
              <p className="text-white/70 mb-6">Play with friends nearby without internet</p>
              
              <div className="space-y-2 text-sm text-white/60 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>No Internet Required</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>Local Friends</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <i className="fas fa-check text-yellow-400"></i>
                  <span>Private Games</span>
                </div>
              </div>
              
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
                onClick={onStartBluetoothGame}
                data-testid="button-start-bluetooth-game"
              >
                Connect
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Tutorial Section */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <div className="bg-slate-800/30 backdrop-blur-sm rounded-xl border border-yellow-500/20 p-8 max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-4">New to 29 Card Game?</h3>
            <p className="text-white/70 mb-6">Learn the rules and strategies of this beloved South Asian card game</p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-semibold"
                onClick={() => setShowTutorial(true)}
                data-testid="button-show-tutorial"
              >
                <i className="fas fa-graduation-cap mr-2"></i>
                Tutorial
              </Button>
              <Button
                variant="outline"
                className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
                onClick={() => window.open("https://www.pagat.com/jass/29.html", "_blank")}
                data-testid="button-show-rules"
              >
                <i className="fas fa-book mr-2"></i>
                Game Rules
              </Button>
              <Button
                variant="outline"
                className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
                onClick={() => setShowTutorial(true)}
                data-testid="button-show-strategies"
              >
                <i className="fas fa-lightbulb mr-2"></i>
                Strategies
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      <TutorialModal isOpen={showTutorial} onClose={() => setShowTutorial(false)} />
    </div>
  );
}
