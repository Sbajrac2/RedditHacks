import { db } from "./db";
import { games, type CreateGameRequest, type SaveGameRequest } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  createGame(game: CreateGameRequest): Promise<any>;
  saveGame(id: number, game: SaveGameRequest): Promise<any>;
  getGames(): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  async createGame(game: CreateGameRequest): Promise<any> {
    const [newGame] = await db.insert(games).values(game).returning();
    return newGame;
  }

  async saveGame(id: number, update: SaveGameRequest): Promise<any> {
    const [saved] = await db.update(games)
      .set({ 
        winner: update.winner,
        moves: update.moves,
        history: update.history,
        status: 'completed'
      })
      .where(eq(games.id, id))
      .returning();
    return saved;
  }

  async getGames(): Promise<any[]> {
    return await db.select().from(games).orderBy(games.createdAt);
  }
}

export const storage = new DatabaseStorage();
