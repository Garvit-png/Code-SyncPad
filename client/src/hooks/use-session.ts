import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type Session, type User, type File, type Message } from "@shared/routes";
import { z } from "zod";

// Combined type for the get session response
type SessionData = {
  session: Session;
  users: User[];
  files: File[];
  messages: Message[];
};

// Create a new session
export function useCreateSession() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.sessions.create.path, {
        method: api.sessions.create.method,
        headers: { "Content-Type": "application/json" },
        body: "{}", // Empty body
      });
      if (!res.ok) throw new Error("Failed to create session");
      return api.sessions.create.responses[201].parse(await res.json());
    },
  });
}

// Join an existing session
export function useJoinSession() {
  return useMutation({
    mutationFn: async (data: { code: string; username: string }) => {
      const validated = api.sessions.join.input.parse(data);
      const res = await fetch(api.sessions.join.path, {
        method: api.sessions.join.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 404) throw new Error("Session not found");
        throw new Error("Failed to join session");
      }
      return api.sessions.join.responses[200].parse(await res.json());
    },
  });
}

// Poll session data
export function useSession(code: string | null) {
  return useQuery({
    queryKey: [api.sessions.get.path, code],
    queryFn: async () => {
      if (!code) return null;
      const url = buildUrl(api.sessions.get.path, { code });
      const res = await fetch(url);
      if (res.status === 404) throw new Error("Session not found");
      if (!res.ok) throw new Error("Failed to fetch session");
      return api.sessions.get.responses[200].parse(await res.json());
    },
    enabled: !!code,
    refetchInterval: 1000, // Poll every 1s for "real-time" feel
  });
}

// Send a chat message
export function useSendMessage(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { userId: number; content: string }) => {
      const validated = api.chat.send.input.parse(data);
      const url = buildUrl(api.chat.send.path, { code });
      const res = await fetch(url, {
        method: api.chat.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.chat.send.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      // Optimistic update or just invalidation
      queryClient.invalidateQueries({ queryKey: [api.sessions.get.path, code] });
    },
  });
}
