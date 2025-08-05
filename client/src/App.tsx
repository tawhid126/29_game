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
    <div className="min-h-screen bg-slate-900">
      {/* App Header */}
      <header className="bg-green-800 border-b-2 border-yellow-500/30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center">
                <i className="fas fa-diamond text-green-800 text-xl"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">29 Card Game</h1>
                <p className="text-sm text-white/70">Traditional South Asian</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-yellow-400/20 px-3 py-1 rounded-full">
                <i className="fas fa-coins text-yellow-400"></i>
                <span className="text-white font-medium" data-testid="text-user-coins">5,000</span>
              </div>
              
              <button 
                className="p-2 text-white hover:bg-yellow-400/20 rounded-lg transition-colors"
                data-testid="button-settings"
              >
                <i className="fas fa-cog"></i>
              </button>
              
              <button 
                className="p-2 text-white hover:bg-yellow-400/20 rounded-lg transition-colors"
                data-testid="button-profile"  
              >
                <i className="fas fa-user-circle text-xl"></i>
              </button>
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
