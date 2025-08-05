import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import NotFound from "@/pages/not-found";
import { GameModeSelector } from "@/pages/GameModeSelector";
import { Game } from "@/pages/Game";

function Router() {
  const [gameMode, setGameMode] = useState<"single" | "online" | "bluetooth" | null>(null);
  const [roomId, setRoomId] = useState<string>();

  const handleStartSinglePlayer = () => {
    setGameMode("single");
  };

  const handleStartOnlineGame = () => {
    setGameMode("online");
    // For now, create a random room ID
    setRoomId(`room-${Date.now()}`);
  };

  const handleStartBluetoothGame = () => {
    setGameMode("bluetooth");
  };

  const handleBackToMenu = () => {
    setGameMode(null);
    setRoomId(undefined);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-800">
      {/* Enhanced App Header */}
      <header className="bg-gradient-to-r from-green-800 via-emerald-700 to-green-800 border-b-2 border-yellow-500/40 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/5 via-transparent to-yellow-400/5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-200">
                  <span className="text-2xl font-bold text-green-800">29</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">29 Card Game</h1>
                <p className="text-sm text-white/80 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Traditional South Asian • Premium Edition
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3 bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 px-4 py-2 rounded-full backdrop-blur-sm border border-yellow-400/30">
                <i className="fas fa-coins text-yellow-400 text-lg animate-spin"></i>
                <span className="text-white font-bold text-lg" data-testid="text-user-coins">5,000</span>
                <span className="text-yellow-400 text-sm">Gold</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <button 
                  className="p-3 text-white hover:bg-yellow-400/20 rounded-xl transition-all duration-200 hover:scale-110 glass-effect"
                  data-testid="button-settings"
                >
                  <i className="fas fa-cog text-lg"></i>
                </button>
                
                <button 
                  className="p-3 text-white hover:bg-yellow-400/20 rounded-xl transition-all duration-200 hover:scale-110 glass-effect"
                  data-testid="button-profile"  
                >
                  <i className="fas fa-user-circle text-xl"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Switch>
        <Route path="/">
          {gameMode ? (
            <Game gameMode={gameMode} roomId={roomId} />
          ) : (
            <GameModeSelector 
              onStartSinglePlayer={handleStartSinglePlayer}
              onStartOnlineGame={handleStartOnlineGame}
              onStartBluetoothGame={handleStartBluetoothGame}
            />
          )}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
