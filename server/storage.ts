import { type Session, type User, type File, type Message, type InsertUser, type InsertFile, type InsertMessage } from "@shared/schema";

export interface IStorage {
  createSession(): Promise<Session>;
  getSessionByCode(code: string): Promise<Session | undefined>;
  
  createUser(username: string, sessionId: number): Promise<User>;
  getUsersInSession(sessionId: number): Promise<User[]>;
  getUser(id: number): Promise<User | undefined>;

  createFile(file: InsertFile): Promise<File>;
  updateFile(id: number, updates: Partial<InsertFile>): Promise<File>;
  deleteFile(id: number): Promise<void>;
  getFiles(sessionId: number): Promise<File[]>;
  getFile(id: number): Promise<File | undefined>;

  createMessage(message: InsertMessage): Promise<Message>;
  getMessages(sessionId: number): Promise<Message[]>;
}

export class MemStorage implements IStorage {
  private sessions: Map<number, Session>;
  private users: Map<number, User>;
  private files: Map<number, File>;
  private messages: Map<number, Message>;
  
  private sessionIdCounter = 1;
  private userIdCounter = 1;
  private fileIdCounter = 1;
  private messageIdCounter = 1;

  constructor() {
    this.sessions = new Map();
    this.users = new Map();
    this.files = new Map();
    this.messages = new Map();
  }

  async createSession(): Promise<Session> {
    const id = this.sessionIdCounter++;
    // Generate a simple 4-digit code
    let code = Math.floor(1000 + Math.random() * 9000).toString();
    // Ensure uniqueness (simple retry)
    while (Array.from(this.sessions.values()).some(s => s.code === code)) {
      code = Math.floor(1000 + Math.random() * 9000).toString();
    }
    
    const session: Session = {
      id,
      code,
      createdAt: new Date(),
    };
    this.sessions.set(id, session);
    
    // Create default files
    await this.createFile({ sessionId: id, name: "index.html", content: "<h1>Hello CodeSync</h1>", language: "html", lockedBy: null });
    await this.createFile({ sessionId: id, name: "style.css", content: "body { font-family: sans-serif; background: #f0f0f0; }", language: "css", lockedBy: null });
    await this.createFile({ sessionId: id, name: "script.js", content: "console.log('Loaded');", language: "javascript", lockedBy: null });

    return session;
  }

  async getSessionByCode(code: string): Promise<Session | undefined> {
    return Array.from(this.sessions.values()).find(s => s.code === code);
  }

  async createUser(username: string, sessionId: number): Promise<User> {
    const id = this.userIdCounter++;
    const user: User = { id, username, sessionId };
    this.users.set(id, user);
    return user;
  }

  async getUsersInSession(sessionId: number): Promise<User[]> {
    return Array.from(this.users.values()).filter(u => u.sessionId === sessionId);
  }
  
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createFile(insertFile: InsertFile): Promise<File> {
    const id = this.fileIdCounter++;
    const file: File = { ...insertFile, id, lockedBy: insertFile.lockedBy ?? null };
    this.files.set(id, file);
    return file;
  }

  async updateFile(id: number, updates: Partial<InsertFile>): Promise<File> {
    const file = this.files.get(id);
    if (!file) throw new Error("File not found");
    const updatedFile = { ...file, ...updates };
    this.files.set(id, updatedFile);
    return updatedFile;
  }

  async deleteFile(id: number): Promise<void> {
    this.files.delete(id);
  }

  async getFiles(sessionId: number): Promise<File[]> {
    return Array.from(this.files.values()).filter(f => f.sessionId === sessionId);
  }

  async getFile(id: number): Promise<File | undefined> {
    return this.files.get(id);
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = this.messageIdCounter++;
    const message: Message = { ...insertMessage, id, timestamp: new Date() };
    this.messages.set(id, message);
    return message;
  }

  async getMessages(sessionId: number): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(m => m.sessionId === sessionId)
      .sort((a, b) => (a.timestamp?.getTime() || 0) - (b.timestamp?.getTime() || 0));
  }
}

export const storage = new MemStorage();
