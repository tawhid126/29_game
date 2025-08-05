import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const tutorialSteps = [
  {
    title: "Welcome to 29 Card Game",
    content: (
      <div className="space-y-4">
        <p className="text-white/80 leading-relaxed">
          29 is a traditional South Asian trick-taking card game played by 4 players in 2 partnerships. 
          Players bid to determine the trump suit and try to score points by winning tricks containing high-value cards.
        </p>
        <div className="bg-slate-700/50 rounded-lg p-4">
          <h5 className="font-semibold text-white mb-2">Game Objective:</h5>
          <p className="text-white/80">Be the first team to reach +6 game points by meeting your bids and winning valuable tricks.</p>
        </div>
      </div>
    )
  },
  {
    title: "Card Values & Ranking",
    content: (
      <div className="space-y-4">
        <div className="bg-slate-700/50 rounded-lg p-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-semibold text-white mb-2">Card Ranking (High to Low):</h5>
              <ul className="text-white/80 space-y-1">
                <li>Jack (J) - 3 points</li>
                <li>Nine (9) - 2 points</li>
                <li>Ace (A) - 1 point</li>
                <li>Ten (10) - 1 point</li>
                <li>King (K) - 0 points</li>
                <li>Queen (Q) - 0 points</li>
                <li>Eight (8) - 0 points</li>
                <li>Seven (7) - 0 points</li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-white mb-2">Total Points:</h5>
              <p className="text-white/80">28 points total (7 points per suit)</p>
              <p className="text-white/80 mt-2">Some variations add 1 point for the last trick, making it 29 points.</p>
            </div>
          </div>
        </div>
      </div>
    )
  },
  {
    title: "Game Flow",
    content: (
      <div className="space-y-4">
        <div className="space-y-4">
          <div className="bg-slate-700/30 rounded-lg p-4">
            <h5 className="font-semibold text-white mb-2">1. Initial Deal</h5>
            <p className="text-white/80">Each player receives 4 cards. Play proceeds counterclockwise.</p>
          </div>
          
          <div className="bg-slate-700/30 rounded-lg p-4">
            <h5 className="font-semibold text-white mb-2">2. Bidding Phase</h5>
            <p className="text-white/80">Players bid from 15-28 points. Highest bidder wins and secretly chooses the trump suit.</p>
          </div>
          
          <div className="bg-slate-700/30 rounded-lg p-4">
            <h5 className="font-semibold text-white mb-2">3. Final Deal</h5>
            <p className="text-white/80">Each player receives 4 more cards (8 total).</p>
          </div>
          
          <div className="bg-slate-700/30 rounded-lg p-4">
            <h5 className="font-semibold text-white mb-2">4. Trick-Taking</h5>
            <p className="text-white/80">Players play cards in tricks. Trump suit is revealed when someone can't follow suit.</p>
          </div>
        </div>
      </div>
    )
  },
  {
    title: "Scoring System",
    content: (
      <div className="space-y-4">
        <div className="bg-slate-700/50 rounded-lg p-4">
          <ul className="text-white/80 space-y-2">
            <li><strong>Bidding team meets/exceeds bid:</strong> +1 game point</li>
            <li><strong>Bidding team fails:</strong> -1 game point</li>
            <li><strong>Marriage bonus:</strong> King and Queen of trump suit = +20 points</li>
            <li><strong>Victory condition:</strong> First team to +6 game points wins</li>
          </ul>
        </div>
      </div>
    )
  },
  {
    title: "Strategic Tips",
    content: (
      <div className="space-y-4">
        <div className="bg-slate-700/30 rounded-lg p-4">
          <ul className="text-white/80 space-y-2">
            <li>• Bid carefully with only 4 cards - consider potential trump suits</li>
            <li>• Track high-value cards (Jacks and Nines) as they're played</li>
            <li>• Use trump cards strategically to win valuable tricks</li>
            <li>• Communicate with your partner through legal card play signals</li>
            <li>• Remember that trump suit stays hidden until someone can't follow suit</li>
          </ul>
        </div>
        <div className="bg-green-600/20 rounded-lg p-4 border border-green-500/30">
          <p className="text-green-200 font-medium">
            Good luck and enjoy playing this classic South Asian card game!
          </p>
        </div>
      </div>
    )
  }
];

export function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const nextStep = () => {
    setCurrentStep(prev => Math.min(tutorialSteps.length - 1, prev + 1));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  const resetAndClose = () => {
    setCurrentStep(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-800 rounded-xl border-2 border-yellow-500/50 max-w-4xl w-full max-h-screen overflow-y-auto"
          data-testid="modal-tutorial"
        >
          <div className="sticky top-0 bg-slate-800 border-b border-yellow-500/30 p-6 flex justify-between items-center">
            <div>
              <h3 className="text-2xl font-bold text-white">How to Play 29 Card Game</h3>
              <div className="text-sm text-white/60 mt-1">
                Step {currentStep + 1} of {tutorialSteps.length}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={resetAndClose}
              className="text-white hover:text-yellow-400"
              data-testid="button-close-tutorial"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
          
          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <h4 className="text-xl font-semibold text-yellow-400 mb-4">
                  {tutorialSteps[currentStep].title}
                </h4>
                {tutorialSteps[currentStep].content}
              </motion.div>
            </AnimatePresence>

            {/* Progress Bar */}
            <div className="mt-8 mb-6">
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 0}
                className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
                data-testid="button-prev-step"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              <div className="flex space-x-2">
                {tutorialSteps.map((_, index) => (
                  <button
                    key={index}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentStep ? 'bg-yellow-400' : 'bg-slate-600'
                    }`}
                    onClick={() => setCurrentStep(index)}
                  />
                ))}
              </div>

              {currentStep === tutorialSteps.length - 1 ? (
                <Button
                  onClick={resetAndClose}
                  className="bg-green-600 hover:bg-green-700 text-white"
                  data-testid="button-finish-tutorial"
                >
                  Get Started
                </Button>
              ) : (
                <Button
                  onClick={nextStep}
                  className="bg-yellow-500 hover:bg-yellow-400 text-slate-900"
                  data-testid="button-next-step"
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
