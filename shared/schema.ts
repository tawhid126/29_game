import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  coins: integer("coins").default(5000),
  gamesPlayed: integer("games_played").default(0),
  gamesWon: integer("games_won").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const gameRooms = pgTable("game_rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  gameMode: text("game_mode").notNull(), // 'single', 'online', 'bluetooth'
  maxPlayers: integer("max_players").default(4),
  currentPlayers: integer("current_players").default(0),
  status: text("status").default("waiting"), // 'waiting', 'playing', 'finished'
  gameState: jsonb("game_state"),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const gameParticipants = pgTable("game_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").references(() => gameRooms.id).notNull(),
  userId: varchar("user_id").references(() => users.id),
  playerPosition: integer("player_position").notNull(), // 0-3
  isAI: boolean("is_ai").default(false),
  team: integer("team").notNull(), // 1 or 2
  joinedAt: timestamp("joined_at").default(sql`now()`),
});

// Card suits and ranks
export const CardSuit = z.enum(["hearts", "diamonds", "clubs", "spades"]);
export const CardRank = z.enum(["J", "9", "A", "10", "K", "Q", "8", "7"]);

export const Card = z.object({
  suit: CardSuit,
  rank: CardRank,
  id: z.string(),
});

export const Player = z.object({
  id: z.string(),
  name: z.string(),
  position: z.number().min(0).max(3),
  team: z.number().min(1).max(2),
  isHuman: z.boolean(),
  cards: z.array(Card),
  isConnected: z.boolean().default(true),
});

export const GameState = z.object({
  id: z.string(),
  mode: z.enum(["single", "online", "bluetooth"]),
  status: z.enum(["waiting", "bidding", "trump_selection", "playing", "finished"]),
  players: z.array(Player),
  currentPlayer: z.number(),
  dealer: z.number(),
  currentRound: z.number().default(1),
  currentTrick: z.number().default(1),
  
  // Bidding phase
  bids: z.array(z.object({
    playerId: z.string(),
    amount: z.number(),
    passed: z.boolean().default(false),
  })),
  currentBid: z.number().default(0),
  biddingPlayer: z.string().optional(),
  winningBid: z.number().default(0),
  winningBidder: z.string().optional(),
  
  // Trump and cards
  trump: CardSuit.optional(),
  trumpRevealed: z.boolean().default(false),
  deck: z.array(Card),
  playedCards: z.array(z.object({
    playerId: z.string(),
    card: Card,
    trickNumber: z.number(),
  })),
  currentTrickCards: z.array(z.object({
    playerId: z.string(),
    card: Card,
  })),
  
  // Scoring
  scores: z.object({
    team1: z.number().default(0),
    team2: z.number().default(0),
  }),
  gamePoints: z.object({
    team1: z.number().default(0),
    team2: z.number().default(0),
  }),
  marriageBonus: z.object({
    team1: z.number().default(0),
    team2: z.number().default(0),
  }),
  
  // Tricks
  completedTricks: z.array(z.object({
    number: z.number(),
    winner: z.string(),
    cards: z.array(z.object({
      playerId: z.string(),
      card: Card,
    })),
    points: z.number(),
  })),
  
  lastAction: z.object({
    type: z.string(),
    playerId: z.string(),
    timestamp: z.number(),
    data: z.any().optional(),
  }).optional(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameRoomSchema = createInsertSchema(gameRooms).pick({
  name: true,
  gameMode: true,
  maxPlayers: true,
});

export const insertGameParticipantSchema = createInsertSchema(gameParticipants).pick({
  roomId: true,
  userId: true,
  playerPosition: true,
  isAI: true,
  team: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertGameRoom = z.infer<typeof insertGameRoomSchema>;
export type GameRoom = typeof gameRooms.$inferSelect;
export type InsertGameParticipant = z.infer<typeof insertGameParticipantSchema>;
export type GameParticipant = typeof gameParticipants.$inferSelect;

export type CardType = z.infer<typeof Card>;
export type PlayerType = z.infer<typeof Player>;
export type GameStateType = z.infer<typeof GameState>;
export type CardSuitType = z.infer<typeof CardSuit>;
export type CardRankType = z.infer<typeof CardRank>;
