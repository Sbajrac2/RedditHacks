import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  status: text("status").notNull().default("active"), // active, completed
  winner: text("winner"), // tiger, goat, null
  moves: integer("moves").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  history: jsonb("history").$type<any[]>().default([]), // Store move history
});

// === EXPLICIT API CONTRACT TYPES ===

// Game Logic Types (Shared)
export type PlayerRole = 'TIGER' | 'GOAT';
export type GamePhase = 'PLACEMENT' | 'MOVEMENT' | 'GAME_OVER';

export interface Position {
  r: number; // row 0-4
  c: number; // col 0-4
}

export interface Piece {
  id: string;
  type: PlayerRole;
  position: Position;
}

export interface Move {
  type: 'PLACE' | 'MOVE';
  pieceType: PlayerRole;
  from?: Position | null; // null for PLACEMENT
  to: Position;
  capturedPieceId?: string; // If a capture happened
}

export interface GameState {
  board: (Piece | null)[][]; // 5x5 grid
  tigers: Piece[];
  goats: Piece[];
  goatsPlaced: number;
  goatsCaptured: number;
  turn: PlayerRole;
  phase: GamePhase;
  winner: PlayerRole | null;
  selectedPieceId: string | null;
  validMoves: Position[]; // For the selected piece
}

// API Schemas
export const insertGameSchema = createInsertSchema(games).omit({ id: true, createdAt: true, history: true });

export type CreateGameRequest = z.infer<typeof insertGameSchema>;
export type GameResponse = typeof games.$inferSelect;
export type SaveGameRequest = {
  winner?: string;
  moves: number;
  history: any[];
};
