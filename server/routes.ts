import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, registerSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register
  app.post("/api/register", async (req, res) => {
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: result.error.issues[0].message });
    }

    const existing = await storage.getUserByUsername(result.data.username);
    if (existing) {
      return res.status(409).json({ message: "Brukernavnet er allerede i bruk" });
    }

    const user = await storage.createUser({
      username: result.data.username,
      password: result.data.password,
      displayName: result.data.displayName,
      email: result.data.email,
    });

    const { password, ...safeUser } = user;
    return res.status(201).json(safeUser);
  });

  // Login
  app.post("/api/login", async (req, res) => {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: result.error.issues[0].message });
    }

    const user = await storage.getUserByUsername(result.data.username);
    if (!user || user.password !== result.data.password) {
      return res.status(401).json({ message: "Feil brukernavn eller passord" });
    }

    const { password, ...safeUser } = user;
    return res.json(safeUser);
  });

  // Get user profile
  app.get("/api/users/:id", async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Bruker ikke funnet" });
    }
    const { password, ...safeUser } = user;
    return res.json(safeUser);
  });

  // Update user profile
  app.patch("/api/users/:id", async (req, res) => {
    const user = await storage.updateUser(req.params.id, {
      displayName: req.body.displayName,
      email: req.body.email,
      bio: req.body.bio,
      avatarUrl: req.body.avatarUrl,
    });
    if (!user) {
      return res.status(404).json({ message: "Bruker ikke funnet" });
    }
    const { password, ...safeUser } = user;
    return res.json(safeUser);
  });

  return httpServer;
}
