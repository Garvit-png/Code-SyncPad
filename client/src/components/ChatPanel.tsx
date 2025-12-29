import { useState, useRef, useEffect } from "react";
import { Message } from "@shared/routes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { useSendMessage } from "@/hooks/use-session";

interface ChatPanelProps {
  messages: Message[];
  currentUserId: number;
  sessionCode: string;
}

export function ChatPanel({ messages, currentUserId, sessionCode }: ChatPanelProps) {
  const [content, setContent] = useState("");
  const sendMessage = useSendMessage(sessionCode);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom on new messages
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    sendMessage.mutate(
      { userId: currentUserId, content },
      { onSuccess: () => setContent("") }
    );
  };

  return (
    <div className="flex flex-col h-full bg-secondary/10 border-l border-border w-80">
      <div className="p-4 border-b border-border/50 flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-primary" />
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Team Chat</span>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground text-sm py-8 italic opacity-50">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.userId === currentUserId;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                >
                  <div className={`flex items-baseline gap-2 mb-1 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
                    <span className="text-xs font-bold text-foreground">{msg.username}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {msg.timestamp ? format(new Date(msg.timestamp), "HH:mm") : ""}
                    </span>
                  </div>
                  <div
                    className={`px-3 py-2 rounded-lg text-sm max-w-[90%] shadow-sm ${
                      isMe
                        ? "bg-primary text-primary-foreground rounded-tr-none"
                        : "bg-secondary text-secondary-foreground rounded-tl-none"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div ref={scrollRef} />
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-border/50 bg-card/50">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-background border-input focus:border-primary h-9 text-sm"
          />
          <Button 
            type="submit" 
            size="icon" 
            className="h-9 w-9 bg-primary hover:bg-primary/90"
            disabled={!content.trim() || sendMessage.isPending}
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
