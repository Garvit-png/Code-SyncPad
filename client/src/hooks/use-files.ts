import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// Create a file
export function useCreateFile(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string; content: string; language: string }) => {
      const validated = api.files.create.input.parse(data);
      const url = buildUrl(api.files.create.path, { code });
      const res = await fetch(url, {
        method: api.files.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to create file");
      return api.files.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.sessions.get.path, code] });
    },
  });
}

// Update a file (content, lock status, etc.)
export function useUpdateFile(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ fileId, ...updates }: { fileId: number; name?: string; content?: string; language?: string; lockedBy?: number | null }) => {
      const validated = api.files.update.input.parse(updates);
      const url = buildUrl(api.files.update.path, { code, fileId });
      const res = await fetch(url, {
        method: api.files.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to update file");
      return api.files.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.sessions.get.path, code] });
    },
  });
}

// Delete a file
export function useDeleteFile(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (fileId: number) => {
      const url = buildUrl(api.files.delete.path, { code, fileId });
      const res = await fetch(url, { method: api.files.delete.method });
      if (!res.ok) throw new Error("Failed to delete file");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.sessions.get.path, code] });
    },
  });
}
