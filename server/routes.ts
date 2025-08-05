import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { GameStateType, insertGameRoomSchema, insertGameParticipantSchema } from "@shared/schema";
import { createGameEngine } from "@shared/gameLogic";

interface WebSocketClient extends WebSocket {
  playerId?: string;
  roomId?: string;
  isAlive?: boolean;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time multiplayer
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Store active connections
  const connections = new Map<string, WebSocketClient>();
  const roomConnections = new Map<string, Set<string>>();

  // API Routes
  app.get("/api/rooms", async (req, res) => {
    try {
      const rooms = await storage.getAvailableRooms();
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch rooms" });
    }
  });

  app.post("/api/rooms", async (req, res) => {
    try {
      const roomData = insertGameRoomSchema.parse(req.body);
      const room = await storage.createGameRoom({
        ...roomData,
        createdBy: req.body.createdBy || "anonymous"
      });
      res.json(room);
    } catch (error) {
      res.status(400).json({ message: "Invalid room data" });
    }
  });

  app.get("/api/rooms/:id", async (req, res) => {
    try {
      const room = await storage.getGameRoom(req.params.id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch room" });
    }
  });

  app.post("/api/rooms/:id/join", async (req, res) => {
    try {
      const { userId, playerPosition, team } = req.body;
      const participantData = insertGameParticipantSchema.parse({
        roomId: req.params.id,
        userId,
        playerPosition,
        isAI: false,
        team
      });
      
      const participant = await storage.addParticipant(participantData);
      
      // Check if room is full and start game
      const participants = await storage.getParticipants(req.params.id);
      if (participants.length === 4) {
        await storage.updateGameRoom(req.params.id, { status: "playing" });
        
        // Initialize game state
        const gameState = createGameEngine(req.params.id, participants);
        await storage.saveGameState(req.params.id, gameState);
        
        // Notify all players in the room
        broadcastToRoom(req.params.id, {
          type: "game_started",
          gameState
        });
      }
      
      res.json(participant);
    } catch (error) {
      res.status(400).json({ message: "Failed to join room" });
    }
  });

  app.get("/api/game/:roomId/state", async (req, res) => {
    try {
      const gameState = await storage.getGameState(req.params.roomId);
      if (!gameState) {
        return res.status(404).json({ message: "Game not found" });
      }
      res.json(gameState);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch game state" });
    }
  });

  // WebSocket connection handling
  wss.on('connection', (ws: WebSocketClient, req) => {
    console.log('New WebSocket connection');
    ws.isAlive = true;

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        await handleWebSocketMessage(ws, message);
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({ 
          type: 'error', 
          message: 'Invalid message format' 
        }));
      }
    });

    ws.on('close', () => {
      handleDisconnection(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      handleDisconnection(ws);
    });
  });

  // Heartbeat to detect broken connections
  const interval = setInterval(() => {
    wss.clients.forEach((ws: WebSocketClient) => {
      if (ws.isAlive === false) {
        handleDisconnection(ws);
        return ws.terminate();
      }
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });

  async function handleWebSocketMessage(ws: WebSocketClient, message: any) {
    const { type, data } = message;

    switch (type) {
      case 'join_room':
        await handleJoinRoom(ws, data);
        break;
      case 'place_bid':
        await handlePlaceBid(ws, data);
        break;
      case 'select_trump':
        await handleSelectTrump(ws, data);
        break;
      case 'play_card':
        await handlePlayCard(ws, data);
        break;
      case 'leave_room':
        await handleLeaveRoom(ws, data);
        break;
      default:
        ws.send(JSON.stringify({ 
          type: 'error', 
          message: 'Unknown message type' 
        }));
    }
  }

  async function handleJoinRoom(ws: WebSocketClient, data: any) {
    const { roomId, playerId } = data;
    
    ws.roomId = roomId;
    ws.playerId = playerId;
    
    connections.set(playerId, ws);
    
    if (!roomConnections.has(roomId)) {
      roomConnections.set(roomId, new Set());
    }
    roomConnections.get(roomId)!.add(playerId);

    // Send current game state to the joining player
    const gameState = await storage.getGameState(roomId);
    if (gameState) {
      ws.send(JSON.stringify({
        type: 'game_state_update',
        gameState
      }));
    }

    // Notify other players in the room
    broadcastToRoom(roomId, {
      type: 'player_joined',
      playerId
    }, playerId);
  }

  async function handlePlaceBid(ws: WebSocketClient, data: any) {
    const { roomId, playerId, bidAmount, passed } = data;
    
    const gameState = await storage.getGameState(roomId);
    if (!gameState || gameState.status !== 'bidding') {
      return ws.send(JSON.stringify({ 
        type: 'error', 
        message: 'Invalid game state for bidding' 
      }));
    }

    // Validate it's the player's turn to bid
    const currentPlayer = gameState.players[gameState.currentPlayer];
    if (currentPlayer.id !== playerId) {
      return ws.send(JSON.stringify({ 
        type: 'error', 
        message: 'Not your turn to bid' 
      }));
    }

    // Process the bid
    gameState.bids.push({
      playerId,
      amount: bidAmount || 0,
      passed: passed || false
    });

    if (!passed && bidAmount > gameState.currentBid) {
      gameState.currentBid = bidAmount;
      gameState.biddingPlayer = playerId;
    }

    // Move to next player
    gameState.currentPlayer = (gameState.currentPlayer + 1) % 4;

    // Check if bidding is complete
    const activeBids = gameState.bids.filter(b => !b.passed);
    if (gameState.bids.length >= 4 && activeBids.length > 0) {
      const winningBid = Math.max(...activeBids.map(b => b.amount));
      const winner = activeBids.find(b => b.amount === winningBid);
      
      if (winner) {
        gameState.winningBid = winningBid;
        gameState.winningBidder = winner.playerId;
        gameState.status = 'trump_selection';
        gameState.currentPlayer = gameState.players.findIndex(p => p.id === winner.playerId);
      }
    }

    await storage.saveGameState(roomId, gameState);
    broadcastToRoom(roomId, {
      type: 'game_state_update',
      gameState
    });
  }

  async function handleSelectTrump(ws: WebSocketClient, data: any) {
    const { roomId, playerId, trump } = data;
    
    const gameState = await storage.getGameState(roomId);
    if (!gameState || gameState.status !== 'trump_selection') {
      return ws.send(JSON.stringify({ 
        type: 'error', 
        message: 'Invalid game state for trump selection' 
      }));
    }

    if (gameState.winningBidder !== playerId) {
      return ws.send(JSON.stringify({ 
        type: 'error', 
        message: 'Only the winning bidder can select trump' 
      }));
    }

    gameState.trump = trump;
    gameState.status = 'playing';
    gameState.currentPlayer = (gameState.dealer + 1) % 4; // Player after dealer starts

    await storage.saveGameState(roomId, gameState);
    broadcastToRoom(roomId, {
      type: 'game_state_update',
      gameState
    });
  }

  async function handlePlayCard(ws: WebSocketClient, data: any) {
    const { roomId, playerId, card } = data;
    
    const gameState = await storage.getGameState(roomId);
    if (!gameState || gameState.status !== 'playing') {
      return ws.send(JSON.stringify({ 
        type: 'error', 
        message: 'Invalid game state for playing cards' 
      }));
    }

    const currentPlayer = gameState.players[gameState.currentPlayer];
    if (currentPlayer.id !== playerId) {
      return ws.send(JSON.stringify({ 
        type: 'error', 
        message: 'Not your turn to play' 
      }));
    }

    // Validate card play (follow suit rules, etc.)
    // TODO: Implement card validation logic

    // Add card to current trick
    gameState.currentTrickCards.push({
      playerId,
      card
    });

    // Remove card from player's hand
    const player = gameState.players.find(p => p.id === playerId);
    if (player) {
      player.cards = player.cards.filter(c => c.id !== card.id);
    }

    // Check if trump should be revealed
    if (!gameState.trumpRevealed && gameState.currentTrickCards.length > 1) {
      const leadSuit = gameState.currentTrickCards[0].card.suit;
      const currentCard = card;
      
      if (currentCard.suit !== leadSuit) {
        gameState.trumpRevealed = true;
      }
    }

    // Check if trick is complete
    if (gameState.currentTrickCards.length === 4) {
      // Determine trick winner and award points
      // TODO: Implement trick resolution logic
      
      gameState.completedTricks.push({
        number: gameState.currentTrick,
        winner: playerId, // TODO: Calculate actual winner
        cards: [...gameState.currentTrickCards],
        points: 0 // TODO: Calculate points
      });
      
      gameState.currentTrickCards = [];
      gameState.currentTrick++;
      // Winner of trick leads next trick
    } else {
      // Move to next player
      gameState.currentPlayer = (gameState.currentPlayer + 1) % 4;
    }

    await storage.saveGameState(roomId, gameState);
    broadcastToRoom(roomId, {
      type: 'game_state_update',
      gameState
    });
  }

  async function handleLeaveRoom(ws: WebSocketClient, data: any) {
    const { roomId, playerId } = data;
    
    if (roomConnections.has(roomId)) {
      roomConnections.get(roomId)!.delete(playerId);
      if (roomConnections.get(roomId)!.size === 0) {
        roomConnections.delete(roomId);
      }
    }
    connections.delete(playerId);
    
    // Notify other players
    broadcastToRoom(roomId, {
      type: 'player_left',
      playerId
    }, playerId);
  }

  function handleDisconnection(ws: WebSocketClient) {
    if (ws.playerId && ws.roomId) {
      handleLeaveRoom(ws, { 
        roomId: ws.roomId, 
        playerId: ws.playerId 
      });
    }
  }

  function broadcastToRoom(roomId: string, message: any, excludePlayerId?: string) {
    const playersInRoom = roomConnections.get(roomId);
    if (!playersInRoom) return;

    playersInRoom.forEach(playerId => {
      if (playerId === excludePlayerId) return;
      
      const connection = connections.get(playerId);
      if (connection && connection.readyState === WebSocket.OPEN) {
        connection.send(JSON.stringify(message));
      }
    });
  }

  return httpServer;
}
