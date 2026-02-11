import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post(api.games.create.path, async (req, res) => {
    try {
      const game = await storage.createGame({});
      res.status(201).json(game);
    } catch (err) {
      res.status(500).json({ message: "Failed to create game" });
    }
  });

  app.patch(api.games.save.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.games.save.input.parse(req.body);
      const game = await storage.saveGame(id, input);
      if (!game) return res.status(404).json({ message: "Game not found" });
      res.json(game);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input" });
      }
      res.status(500).json({ message: "Failed to save game" });
    }
  });

  app.get(api.games.list.path, async (req, res) => {
    const games = await storage.getGames();
    res.json(games);
  });

  return httpServer;
}
