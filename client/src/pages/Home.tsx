import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateSession, useJoinSession } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Code2, Users, Zap, ArrowRight, Terminal } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState<"create" | "join">("create");

  const createSession = useCreateSession();
  const joinSession = useJoinSession();

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) return;

    try {
      if (mode === "create") {
        const session = await createSession.mutateAsync();
        // Auto-join the created session
        const result = await joinSession.mutateAsync({ 
          code: session.code, 
          username 
        });
        
        // Persist user info for the session page
        localStorage.setItem(`codeSync_user_${session.code}`, JSON.stringify(result.user));
        setLocation(`/session/${session.code}`);
      } else {
        if (!code) return;
        const result = await joinSession.mutateAsync({ code, username });
        
        localStorage.setItem(`codeSync_user_${code}`, JSON.stringify(result.user));
        setLocation(`/session/${code}`);
      }
    } catch (error) {
      console.error(error);
      // Toast would be handled by a global error handler or specific toast here
    }
  };

  const isPending = createSession.isPending || joinSession.isPending;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10 opacity-50" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] -z-10 opacity-30" />

      {/* Navbar */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
        <div className="flex items-center gap-2 font-display font-bold text-2xl tracking-tight">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-purple-400 flex items-center justify-center shadow-lg shadow-primary/25">
            <Code2 className="text-white w-6 h-6" />
          </div>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
            CodeSync
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a href="#" className="hover:text-foreground transition-colors">Features</a>
          <a href="#" className="hover:text-foreground transition-colors">Pricing</a>
          <a href="#" className="hover:text-foreground transition-colors">Documentation</a>
          <Button variant="ghost" className="text-foreground hover:bg-secondary">Login</Button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-12 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/50 border border-white/5 text-xs font-medium text-primary mb-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Real-time collaboration is now live
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-white leading-[1.1]">
            Code together, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
              in perfect sync.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A lightweight, powerful collaborative code editor for teams. 
            Share code, chat, and run projects instantly in your browser.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-md"
        >
          <Card className="glass-panel p-1">
            <div className="bg-background/50 rounded-xl p-6 space-y-6">
              <div className="flex p-1 bg-secondary rounded-lg">
                <button
                  onClick={() => setMode("create")}
                  className={`flex-1 text-sm font-medium py-2 rounded-md transition-all duration-200 ${
                    mode === "create" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  New Session
                </button>
                <button
                  onClick={() => setMode("join")}
                  className={`flex-1 text-sm font-medium py-2 rounded-md transition-all duration-200 ${
                    mode === "join" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Join Session
                </button>
              </div>

              <form onSubmit={handleAction} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">
                    Display Name
                  </label>
                  <Input
                    placeholder="Enter your name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="h-12 bg-secondary/50 border-input focus:border-primary focus:ring-4 focus:ring-primary/10 text-lg"
                    required
                  />
                </div>

                {mode === "join" && (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">
                      Session Code
                    </label>
                    <Input
                      placeholder="e.g. abcd-1234"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="h-12 bg-secondary/50 border-input focus:border-primary focus:ring-4 focus:ring-primary/10 text-lg font-mono"
                      required
                    />
                  </div>
                )}

                <Button 
                  type="submit" 
                  disabled={isPending}
                  className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isPending ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  ) : (
                    mode === "create" ? "Start Coding" : "Join Room"
                  )}
                  {!isPending && <ArrowRight className="ml-2 h-5 w-5" />}
                </Button>
              </form>
            </div>
          </Card>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-20">
          {[
            { icon: Terminal, title: "Web-based Editor", desc: "Monaco-powered editor with syntax highlighting for web languages." },
            { icon: Users, title: "Real-time Sync", desc: "Collaborate with your team instantly with live state management." },
            { icon: Zap, title: "Instant Preview", desc: "Run your HTML/CSS/JS code immediately in a secure sandbox." },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="p-6 rounded-2xl bg-secondary/20 border border-white/5 hover:bg-secondary/40 transition-colors"
            >
              <feature.icon className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2 text-foreground">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
