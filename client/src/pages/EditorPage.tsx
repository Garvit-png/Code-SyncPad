import { useEffect, useState, useCallback } from "react";
import { useRoute, useLocation } from "wouter";
import { useSession } from "@/hooks/use-session";
import { useUpdateFile, useDeleteFile } from "@/hooks/use-files";
import { FileExplorer } from "@/components/FileExplorer";
import { ChatPanel } from "@/components/ChatPanel";
import { CreateFileModal } from "@/components/CreateFileModal";
import { RunPreviewModal } from "@/components/RunPreviewModal";
import Editor from "@monaco-editor/react";
import { Loader2, Play, Share2, Lock, MonitorPlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { debounce } from "lodash";
import { cn } from "@/lib/utils";

export default function EditorPage() {
  const [match, params] = useRoute("/session/:code");
  const sessionCode = params?.code || "";
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: sessionData, isLoading, error } = useSession(sessionCode);
  const updateFile = useUpdateFile(sessionCode);
  const deleteFile = useDeleteFile(sessionCode);

  const [activeFileId, setActiveFileId] = useState<number | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  
  // Local state for editor content to prevent jitter while typing
  const [editorContent, setEditorContent] = useState<string>("");

  // Get current user from local storage (persisted from landing page)
  // In a real app, this would be a proper auth context
  const [currentUser, setCurrentUser] = useState<{ id: number; username: string } | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem(`codeSync_user_${sessionCode}`);
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    } else {
      // If no user found, redirect to join page
      setLocation("/");
    }
  }, [sessionCode, setLocation]);

  // Set initial active file when files load
  useEffect(() => {
    if (sessionData?.files && sessionData.files.length > 0 && activeFileId === null) {
      setActiveFileId(sessionData.files[0].id);
    }
  }, [sessionData?.files, activeFileId]);

  // Sync editor content when active file changes or remote update happens (if not currently editing)
  const activeFile = sessionData?.files.find((f) => f.id === activeFileId);
  
  useEffect(() => {
    if (activeFile) {
      setEditorContent(activeFile.content);
    }
  }, [activeFileId, activeFile?.content]); // Be careful with content dependency here

  // Debounced save
  const debouncedSave = useCallback(
    debounce((fileId: number, newContent: string) => {
      updateFile.mutate({ fileId, content: newContent });
    }, 1000),
    [updateFile]
  );

  const handleEditorChange = (value: string | undefined) => {
    if (value === undefined || !activeFile) return;
    setEditorContent(value);
    debouncedSave(activeFile.id, value);
  };

  const copySessionCode = () => {
    navigator.clipboard.writeText(sessionCode);
    toast({
      title: "Copied!",
      description: "Session code copied to clipboard.",
    });
  };

  if (isLoading || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-primary">
        <Loader2 className="w-12 h-12 animate-spin mb-4" />
        <p className="text-muted-foreground font-mono animate-pulse">Initializing Environment...</p>
      </div>
    );
  }

  if (error || !sessionData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <h1 className="text-2xl font-bold text-destructive mb-2">Error Loading Session</h1>
        <p className="text-muted-foreground mb-6">{error?.message || "Session not found"}</p>
        <Button onClick={() => setLocation("/")}>Back to Home</Button>
      </div>
    );
  }

  const isLocked = activeFile?.lockedBy && activeFile.lockedBy !== currentUser.id;
  const lockedByUser = sessionData.users.find(u => u.id === activeFile?.lockedBy);

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b border-border flex items-center justify-between px-4 bg-card/50 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4">
          <div className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            CodeSync
          </div>
          <div className="h-4 w-[1px] bg-border mx-2" />
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/30 px-3 py-1.5 rounded-full border border-white/5">
             <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             Session: <span className="font-mono text-foreground font-bold">{sessionCode}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-2 mr-4">
            {sessionData.users.map((u) => (
              <div
                key={u.id}
                className="w-8 h-8 rounded-full bg-secondary border-2 border-background flex items-center justify-center text-xs font-bold text-foreground"
                title={u.username}
              >
                {u.username.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
          
          <Button variant="outline" size="sm" onClick={copySessionCode} className="gap-2 hidden sm:flex">
            <Share2 className="w-4 h-4" />
            Share
          </Button>

          <Button 
            size="sm" 
            onClick={() => setIsPreviewOpen(true)}
            className="gap-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white border-0 shadow-lg shadow-emerald-900/20"
          >
            <Play className="w-4 h-4 fill-current" />
            Run
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - File Explorer */}
        <FileExplorer
          files={sessionData.files}
          activeFileId={activeFileId}
          onSelectFile={setActiveFileId}
          onDeleteFile={(id) => deleteFile.mutate(id)}
          onCreateFile={() => setIsCreateModalOpen(true)}
        />

        {/* Center - Editor */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e] relative">
          {activeFile ? (
            <>
               {/* File Tab Header */}
              <div className="h-9 bg-[#1e1e1e] flex items-center px-4 border-b border-[#2b2b2b]">
                 <span className="text-sm text-gray-300 flex items-center gap-2">
                    {activeFile.name}
                    {isLocked && (
                      <span className="text-xs text-amber-500 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded">
                        <Lock className="w-3 h-3" />
                        Locked by {lockedByUser?.username}
                      </span>
                    )}
                 </span>
              </div>

              {/* Editor Instance */}
              <div className="flex-1 relative">
                <Editor
                  height="100%"
                  language={activeFile.language}
                  value={editorContent}
                  onChange={handleEditorChange}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: 'JetBrains Mono',
                    readOnly: !!isLocked,
                    padding: { top: 16 },
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    cursorBlinking: "smooth",
                    cursorSmoothCaretAnimation: "on",
                  }}
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
              <MonitorPlay className="w-16 h-16 mb-4 opacity-20" />
              <h3 className="text-lg font-medium mb-2">No File Selected</h3>
              <p className="text-sm max-w-xs">Select a file from the explorer or create a new one to start coding.</p>
              <Button onClick={() => setIsCreateModalOpen(true)} variant="outline" className="mt-6">
                Create File
              </Button>
            </div>
          )}
        </div>

        {/* Right Sidebar - Chat */}
        <ChatPanel 
          messages={sessionData.messages} 
          currentUserId={currentUser.id}
          sessionCode={sessionCode}
        />
      </div>

      {/* Modals */}
      <CreateFileModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        sessionCode={sessionCode}
      />
      
      <RunPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        files={sessionData.files}
      />
    </div>
  );
}
