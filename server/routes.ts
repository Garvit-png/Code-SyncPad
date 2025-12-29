import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Create Session
  app.post(api.sessions.create.path, async (req, res) => {
    const session = await storage.createSession();
    res.status(201).json({ code: session.code });
  });

  // Join Session
  app.post(api.sessions.join.path, async (req, res) => {
    const { code, username } = req.body;
    const session = await storage.getSessionByCode(code);
    
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const user = await storage.createUser(username, session.id);
    res.json({ user, session });
  });

  // Get Session State
  app.get(api.sessions.get.path, async (req, res) => {
    const code = req.params.code;
    const session = await storage.getSessionByCode(code);
    
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const [users, files, messages] = await Promise.all([
      storage.getUsersInSession(session.id),
      storage.getFiles(session.id),
      storage.getMessages(session.id)
    ]);

    res.json({ session, users, files, messages });
  });

  // Create File
  app.post(api.files.create.path, async (req, res) => {
    const code = req.params.code;
    const session = await storage.getSessionByCode(code);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const input = api.files.create.input.parse(req.body);
    const file = await storage.createFile({ ...input, sessionId: session.id });
    res.status(201).json(file);
  });

  // Update File
  app.put(api.files.update.path, async (req, res) => {
    const fileId = parseInt(req.params.fileId);
    const input = api.files.update.input.parse(req.body);
    
    try {
      const file = await storage.updateFile(fileId, input);
      res.json(file);
    } catch (e) {
      res.status(404).json({ message: "File not found" });
    }
  });

  // Delete File
  app.delete(api.files.delete.path, async (req, res) => {
    const fileId = parseInt(req.params.fileId);
    await storage.deleteFile(fileId);
    res.status(204).send();
  });

  // Send Message
  app.post(api.chat.send.path, async (req, res) => {
    const code = req.params.code;
    const session = await storage.getSessionByCode(code);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const input = api.chat.send.input.parse(req.body);
    const user = await storage.getUser(input.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const message = await storage.createMessage({
      sessionId: session.id,
      userId: user.id,
      username: user.username,
      content: input.content
    });

    res.status(201).json(message);
  });

  return httpServer;
}
