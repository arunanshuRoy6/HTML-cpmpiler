/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Code2, 
  Download, 
  Layout, 
  Copy, 
  Check, 
  Monitor, 
  Tablet, 
  Smartphone,
  ExternalLink,
  RefreshCw,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { cn } from './lib/utils';

type Tab = 'html' | 'css' | 'js';
type LayoutType = 'horizontal' | 'vertical';
type ViewportSize = 'desktop' | 'tablet' | 'mobile';

const DEFAULT_HTML = `<!DOCTYPE html>
<html>
<head>
  <title>XOXO Project</title>
</head>
<body>
  <div class="card">
    <h1>Hello World!</h1>
    <p>Start editing to see the magic happen.</p>
    <button id="btn">Click me!</button>
  </div>
</body>
</html>`;

const DEFAULT_CSS = `body {
  font-family: 'Inter', sans-serif;
  background: #000;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  margin: 0;
}

.card {
  background: #111;
  padding: 3rem;
  border: 1px solid #C0FF00;
  text-align: center;
  box-shadow: 10px 10px 0 #C0FF00;
}

h1 {
  font-size: 4rem;
  font-weight: 900;
  margin: 0;
  letter-spacing: -2px;
}

button {
  background: white;
  color: black;
  border: none;
  padding: 0.75rem 1.5rem;
  margin-top: 2rem;
  font-weight: 900;
  text-transform: uppercase;
  cursor: pointer;
}

button:hover {
  background: #C0FF00;
}`;

const DEFAULT_JS = `document.getElementById('btn').addEventListener('click', () => {
  console.log('Button clicked!');
  alert('XOXO: Action triggered');
});`;

export default function App() {
  const [projectName, setProjectName] = useState(() => localStorage.getItem('forge_project_name') || 'XOXO Project');
  const [html, setHtml] = useState(() => localStorage.getItem('forge_html') || DEFAULT_HTML);
  const [css, setCss] = useState(() => localStorage.getItem('forge_css') || DEFAULT_CSS);
  const [js, setJs] = useState(() => localStorage.getItem('forge_js') || DEFAULT_JS);
  
  const [activeTab, setActiveTab] = useState<Tab>('html');
  const [layout, setLayout] = useState<LayoutType>('horizontal');
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [srcCode, setSrcCode] = useState('');
  const [previewKey, setPreviewKey] = useState(0);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    localStorage.setItem('forge_project_name', projectName);
    localStorage.setItem('forge_html', html);
    localStorage.setItem('forge_css', css);
    localStorage.setItem('forge_js', js);
  }, [projectName, html, css, js]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      let combined = "";
      const lowerHtml = html.toLowerCase();
      const hasHtml = lowerHtml.includes('<html');
      
      if (hasHtml) {
        combined = html;
        if (lowerHtml.includes('</head>')) {
          combined = combined.replace(/<\/head>/i, `<style>${css}</style></head>`);
        } else if (lowerHtml.includes('<body>')) {
          combined = combined.replace(/<body>/i, `<body><style>${css}</style>`);
        } else {
          combined = `<style>${css}</style>` + combined;
        }

        if (lowerHtml.includes('</body>')) {
          combined = combined.replace(/<\/body>/i, `<script>${js.replace(/<\/script>/g, '<\\/script>')}<\/script></body>`);
        } else {
          combined = combined + `<script>${js.replace(/<\/script>/g, '<\\/script>')}<\/script>`;
        }
      } else {
        combined = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>${css}</style>
</head>
<body>
  ${html}
  <script>${js.replace(/<\/script>/g, '<\\/script>')}<\/script>
</body>
</html>`;
      }
      setSrcCode(combined);
    }, 300);

    return () => clearTimeout(timeout);
  }, [html, css, js]);

  const handleCopy = () => {
    navigator.clipboard.writeText(html + '\n<style>\n' + css + '\n</style>\n<script>\n' + js + '\n</script>');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenLive = () => {
    const fullHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${projectName}</title>
    <style>${css}</style>
</head>
<body>
    ${html}
    <script>${js}<\/script>
</body>
</html>`;
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const handleDownload = () => {
    const fullHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${projectName}</title>
    <style>${css}</style>
</head>
<body>
    ${html}
    <script>${js}<\/script>
</body>
</html>`;
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.toLowerCase().replace(/\s+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const forceRefresh = () => setPreviewKey(k => k + 1);

  return (
    <div className="flex flex-col h-screen bg-black-pure text-white font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-border-dark flex items-center justify-between px-8 bg-black-pure relative z-20">
        <div className="flex items-center gap-10">
          <div className="text-2xl font-black tracking-tighter italic select-none">
            XOXO<span className="text-neon">_</span>
          </div>
          
          <nav className="hidden xl:flex items-center">
            <ul className="flex items-center gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
              <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#" className="hover:text-white transition-colors">About</a></li>
              <li><a href="#" className="hover:text-white transition-colors text-white border-b-2 border-neon pb-1">Editor</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center bg-black-surface border border-border-dark rounded-sm px-4 py-1.5 min-w-[200px]">
            <input 
              type="text" 
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="bg-transparent border-none outline-none text-[11px] font-bold uppercase tracking-widest text-zinc-300 w-full"
              placeholder="PROJECT_NAME"
            />
            <button 
              onClick={handleOpenLive}
              className="ml-3 text-neon hover:text-white transition-colors flex items-center gap-1.5"
              title="Run Project in New Tab"
            >
              <span className="text-[9px] font-black underline underline-offset-4 whitespace-nowrap">LIVE RUN</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <div className="h-6 w-[1px] bg-border-dark mx-2 hidden lg:block" />

          <div className="flex items-center gap-1">
            <button 
              onClick={() => setLayout(l => l === 'horizontal' ? 'vertical' : 'horizontal')}
              className="p-2 hover:bg-black-soft border border-transparent hover:border-border-dark rounded-sm transition-all text-zinc-500 hover:text-white"
            >
              <Layout className={cn("w-4 h-4", layout === 'vertical' && "rotate-90")} />
            </button>
            <button 
              onClick={handleCopy}
              className="flex items-center gap-2 bg-white text-black px-4 py-2 text-[11px] font-black uppercase tracking-wider hover:bg-neon transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden lg:inline">{copied ? 'Copied' : 'Copy All'}</span>
            </button>
            <button 
              onClick={handleDownload}
              className="flex items-center gap-2 bg-black-soft border border-border-dark text-white px-4 py-2 text-[11px] font-black uppercase tracking-wider hover:bg-zinc-800 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden lg:inline">Download</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className={cn(
        "flex flex-1 overflow-hidden",
        layout === 'vertical' ? "flex-col" : "flex-row"
      )}>
        <section className={cn(
          "flex flex-col bg-black-soft border-border-dark group",
          layout === 'vertical' ? "h-1/2 w-full border-b" : "w-1/2 h-full border-r"
        )}>
          <div className="flex items-center justify-between px-6 h-12 border-b border-border-dark bg-black-pure">
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
              <Code2 className="w-3 h-3 text-neon mt-[-1px]" />
              <span>Filesystem</span>
            </div>
            
            <div className="flex items-center bg-black-soft rounded-sm p-1 overflow-x-auto noscrollbar">
              {(['html', 'css', 'js'] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-4 py-1 text-[9px] font-bold uppercase tracking-widest transition-all rounded-sm",
                    activeTab === tab ? "bg-neon text-black" : "text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 relative font-mono text-xs overflow-hidden">
            <AnimatePresence mode="wait">
              {activeTab === 'html' && (
                <CodeEditor 
                  key="html"
                  value={html}
                  onChange={setHtml}
                  color="text-zinc-100"
                />
              )}
              {activeTab === 'css' && (
                <CodeEditor 
                  key="css"
                  value={css}
                  onChange={setCss}
                  color="text-neon"
                />
              )}
              {activeTab === 'js' && (
                <CodeEditor 
                  key="js"
                  value={js}
                  onChange={setJs}
                  color="text-zinc-300"
                />
              )}
            </AnimatePresence>
          </div>
        </section>

        <section className={cn(
          "bg-white relative flex flex-col pt-12 overflow-hidden",
          isFullscreen ? "fixed inset-0 z-50 p-0 pt-12" : "",
          layout === 'vertical' ? "h-1/2 w-full" : "w-1/2 h-full"
        )}>
          <div className="absolute top-0 left-0 right-0 h-12 flex items-center justify-between px-6 bg-zinc-100 border-b border-zinc-200 z-10">
            <h3 className="text-[10px] font-bold uppercase tracking-tighter text-zinc-800">
              Live View <span className="text-zinc-400 mx-1">//</span> Preview
            </h3>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-1">
                {(['desktop', 'tablet', 'mobile'] as ViewportSize[]).map((v) => (
                  <button 
                    key={v}
                    onClick={() => setViewport(v)}
                    className={cn(
                      "p-1.5 rounded-sm transition-all", 
                      viewport === v ? "bg-black text-neon" : "text-zinc-400 hover:text-zinc-600 hover:bg-zinc-200"
                    )}
                  >
                    {v === 'desktop' ? <Monitor className="w-3.5 h-3.5" /> : 
                     v === 'tablet' ? <Tablet className="w-3.5 h-3.5" /> : 
                     <Smartphone className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
              
              <div className="w-[1px] h-4 bg-zinc-200" />
              
              <button 
                onClick={forceRefresh}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 transition-all"
                title="Force Refresh Preview"
              >
                <div className={cn("transition-transform duration-500", previewKey > 0 && "rotate-180")}>
                  <RefreshCw className="w-3.5 h-3.5" />
                </div>
              </button>

              <button 
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 transition-all"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex-1 w-full h-full flex justify-center items-center bg-zinc-200/50 p-4 transition-all overflow-auto">
            <div className={cn(
              "bg-white shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] rounded-sm overflow-hidden",
              viewport === 'desktop' ? "w-full h-full" : 
              viewport === 'tablet' ? "w-[768px] h-full" : "w-[375px] h-full"
            )}>
              <iframe
                key={previewKey}
                ref={iframeRef}
                srcDoc={srcCode}
                title="Preview"
                className="w-full h-full border-none"
                sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="h-8 bg-neon flex items-center justify-between px-4 text-black text-[9px] font-black uppercase tracking-wider">
        <div className="flex items-center gap-6">
          <span className="flex items-center"><span className="opacity-40 mr-2">Branch:</span> master</span>
          <span className="hidden sm:inline">UTF-8 / Space: 2</span>
          <span>{html.length + css.length + js.length} chars</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden sm:block">Ln 14, Col 22</div>
          <div className="bg-black text-white px-2 py-0.5 rounded-sm">System Ready</div>
        </div>
      </footer>
    </div>
  );
}

interface CodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  color: string;
  key?: string;
}

function CodeEditor({ value, onChange, color }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lines = value.split('\n');

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="absolute inset-0 flex"
    >
      <div className="w-10 bg-black-pure border-r border-border-dark flex flex-col pt-4 items-center text-zinc-700 select-none">
        {lines.map((_, i) => (
          <div key={i} className="h-6 leading-6 text-[9px] font-mono tracking-tighter">{i + 1}</div>
        ))}
      </div>
      
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "flex-1 bg-transparent resize-none p-4 outline-none leading-6 placeholder:text-slate-700 caret-blue-500",
          color
        )}
        spellCheck="false"
        placeholder="Type your code here..."
      />
    </motion.div>
  );
}
