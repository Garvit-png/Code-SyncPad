import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { File } from "@shared/routes";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface RunPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: File[];
}

export function RunPreviewModal({ isOpen, onClose, files }: RunPreviewModalProps) {
  const [srcDoc, setSrcDoc] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      
      // Basic bundler logic: find index.html, inject CSS and JS
      const htmlFile = files.find(f => f.name.endsWith('.html')) || files.find(f => f.language === 'html');
      const cssFiles = files.filter(f => f.language === 'css');
      const jsFiles = files.filter(f => f.language === 'javascript');

      let htmlContent = htmlFile ? htmlFile.content : '<div style="font-family: sans-serif; padding: 20px;">No HTML file found. Create an index.html file to see output.</div>';

      // Inject CSS
      const styles = cssFiles.map(f => `<style>${f.content}</style>`).join('\n');
      
      // Inject JS - primitive injection
      const scripts = jsFiles.map(f => `<script>${f.content}</script>`).join('\n');

      // Construct the final document
      // If HTML has <head>, inject styles there. Else prepend.
      if (htmlContent.includes('</head>')) {
        htmlContent = htmlContent.replace('</head>', `${styles}</head>`);
      } else {
        htmlContent = `${styles}${htmlContent}`;
      }

      // If HTML has <body>, inject scripts at end. Else append.
      if (htmlContent.includes('</body>')) {
        htmlContent = htmlContent.replace('</body>', `${scripts}</body>`);
      } else {
        htmlContent = `${htmlContent}${scripts}`;
      }

      setSrcDoc(htmlContent);
      
      // Fake loading delay for UX
      setTimeout(() => setLoading(false), 500);
    }
  }, [isOpen, files]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col bg-card border-border p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-white/10 bg-secondary/30">
          <DialogTitle className="font-display flex items-center gap-2">
             Live Preview
             {loading && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 bg-white relative w-full h-full">
           <iframe
             srcDoc={srcDoc}
             title="preview"
             sandbox="allow-scripts"
             width="100%"
             height="100%"
             className="border-none w-full h-full"
           />
        </div>
      </DialogContent>
    </Dialog>
  );
}
