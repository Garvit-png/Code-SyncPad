import { File } from "@shared/routes";
import { Plus, Trash2, FileCode, FileJson, FileType, File as FileIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface FileExplorerProps {
  files: File[];
  activeFileId: number | null;
  onSelectFile: (id: number) => void;
  onDeleteFile: (id: number) => void;
  onCreateFile: () => void;
}

const getFileIcon = (filename: string) => {
  if (filename.endsWith('.js') || filename.endsWith('.ts')) return <FileCode className="w-4 h-4 text-yellow-400" />;
  if (filename.endsWith('.html')) return <FileType className="w-4 h-4 text-orange-500" />;
  if (filename.endsWith('.css')) return <FileType className="w-4 h-4 text-blue-400" />;
  if (filename.endsWith('.json')) return <FileJson className="w-4 h-4 text-green-400" />;
  return <FileIcon className="w-4 h-4 text-gray-400" />;
};

export function FileExplorer({ files, activeFileId, onSelectFile, onDeleteFile, onCreateFile }: FileExplorerProps) {
  return (
    <div className="flex flex-col h-full bg-secondary/20 border-r border-border w-64">
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Explorer</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" variant="ghost" className="h-6 w-6 hover:bg-primary/20 hover:text-primary" onClick={onCreateFile}>
              <Plus className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>New File</TooltipContent>
        </Tooltip>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {files.length === 0 ? (
          <div className="p-4 text-center">
            <p className="text-sm text-muted-foreground mb-2">No files yet.</p>
            <Button variant="outline" size="sm" onClick={onCreateFile} className="text-xs">
              Create one
            </Button>
          </div>
        ) : (
          <div className="space-y-0.5 px-2">
            {files.map((file) => (
              <div
                key={file.id}
                className={cn(
                  "group flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-all duration-200",
                  activeFileId === file.id 
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground border border-transparent"
                )}
                onClick={() => onSelectFile(file.id)}
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  {getFileIcon(file.name)}
                  <span className="text-sm truncate font-medium">{file.name}</span>
                </div>
                
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20 hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete ${file.name}?`)) onDeleteFile(file.id);
                  }}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
