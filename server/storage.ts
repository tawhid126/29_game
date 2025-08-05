import { type User, type InsertUser, type GameRoom, type InsertGameRoom, type GameParticipant, type InsertGameParticipant, type GameStateType } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStats(id: string, gamesPlayed: number, gamesWon: number, coins: number): Promise<User | undefined>;

  // Game room management
  createGameRoom(room: InsertGameRoom & { createdBy: string }): Promise<GameRoom>;
  getGameRoom(id: string): Promise<GameRoom | undefined>;
  updateGameRoom(id: string, updates: Partial<GameRoom>): Promise<GameRoom | undefined>;
  deleteGameRoom(id: string): Promise<boolean>;
  getAvailableRooms(): Promise<GameRoom[]>;
  
  // Game participants
  addParticipant(participant: InsertGameParticipant): Promise<GameParticipant>;
  getParticipants(roomId: string): Promise<GameParticipant[]>;
  removeParticipant(roomId: string, userId: string): Promise<boolean>;
  
  // Game state
  saveGameState(roomId: string, gameState: GameStateType): Promise<boolean>;
  getGameState(roomId: string): Promise<GameStateType | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private gameRooms: Map<string, GameRoom>;
  private gameParticipants: Map<string, GameParticipant[]>;
  private gameStates: Map<string, GameStateType>;

  constructor() {
    this.users = new Map();
    this.gameRooms = new Map();
    this.gameParticipants = new Map();
    this.gameStates = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      coins: 5000,
      gamesPlayed: 0,
      gamesWon: 0,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserStats(id: string, gamesPlayed: number, gamesWon: number, coins: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, gamesPlayed, gamesWon, coins };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async createGameRoom(room: InsertGameRoom & { createdBy: string }): Promise<GameRoom> {
    const id = randomUUID();
    const gameRoom: GameRoom = {
      ...room,
      id,
      currentPlayers: 0,
      status: "waiting",
      gameState: null,
      createdAt: new Date(),
    };
    this.gameRooms.set(id, gameRoom);
    this.gameParticipants.set(id, []);
    return gameRoom;
  }

  async getGameRoom(id: string): Promise<GameRoom | undefined> {
    return this.gameRooms.get(id);
  }

  async updateGameRoom(id: string, updates: Partial<GameRoom>): Promise<GameRoom | undefined> {
    const room = this.gameRooms.get(id);
    if (!room) return undefined;
    
    const updatedRoom = { ...room, ...updates };
    this.gameRooms.set(id, updatedRoom);
    return updatedRoom;
  }

  async deleteGameRoom(id: string): Promise<boolean> {
    const deleted = this.gameRooms.delete(id);
    this.gameParticipants.delete(id);
    this.gameStates.delete(id);
    return deleted;
  }

  async getAvailableRooms(): Promise<GameRoom[]> {
    return Array.from(this.gameRooms.values()).filter(
      room => room.status === "waiting" && 
               (room.currentPlayers || 0) < (room.maxPlayers || 4)
    );
  }

  async addParticipant(participant: InsertGameParticipant): Promise<GameParticipant> {
    const id = randomUUID();
    const gameParticipant: GameParticipant = {
      ...participant,
      id,
      joinedAt: new Date(),
    };
    
    const participants = this.gameParticipants.get(participant.roomId) || [];
    participants.push(gameParticipant);
    this.gameParticipants.set(participant.roomId, participants);
    
    // Update room player count
    const room = this.gameRooms.get(participant.roomId);
    if (room) {
      await this.updateGameRoom(participant.roomId, { 
        currentPlayers: participants.length 
      });
    }
    
    return gameParticipant;
  }

  async getParticipants(roomId: string): Promise<GameParticipant[]> {
    return this.gameParticipants.get(roomId) || [];
  }

  async removeParticipant(roomId: string, userId: string): Promise<boolean> {
    const participants = this.gameParticipants.get(roomId) || [];
    const filteredParticipants = participants.filter(p => p.userId !== userId);
    
    if (filteredParticipants.length === participants.length) {
      return false; // No participant found
    }
    
    this.gameParticipants.set(roomId, filteredParticipants);
    
    // Update room player count
    const room = this.gameRooms.get(roomId);
    if (room) {
      await this.updateGameRoom(roomId, { 
        currentPlayers: filteredParticipants.length 
      });
    }
    
    return true;
  }

  async saveGameState(roomId: string, gameState: GameStateType): Promise<boolean> {
    this.gameStates.set(roomId, gameState);
    
    // Also update the room's gameState field
    const room = this.gameRooms.get(roomId);
    if (room) {
      await this.updateGameRoom(roomId, { gameState: gameState as any });
    }
    
    return true;
  }

  async getGameState(roomId: string): Promise<GameStateType | undefined> {
    return this.gameStates.get(roomId);
  }
}

export const storage = new MemStorage();
