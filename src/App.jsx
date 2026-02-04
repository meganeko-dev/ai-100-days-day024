import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Edit3, Eye, Trash2, Download, CheckCircle } from 'lucide-react';

const STORAGE_KEY = 'day24_md_fast_stable';

const App = () => {
  const [previewText, setPreviewText] = useState(() => {
    if (typeof window === 'undefined') return '# SwiftMark';
    return window.localStorage.getItem(STORAGE_KEY) || '# SwiftMark';
  });

  const editorRef = useRef(null);
  const timerRef = useRef(null);
  const [isPreview, setIsPreview] = useState(false);
  const [isSynced, setIsSynced] = useState(true);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerText = previewText;
    }
  }, []);

  const handleInput = () => {
    setIsSynced(false);
    
    if (timerRef.current) clearTimeout(timerRef.current);

    // 【改善】待ち時間を 500ms -> 250ms に短縮
    // これにより、IME（日本語入力）を保護しつつ、体感速度を2倍に高めます
    timerRef.current = setTimeout(() => {
      if (!editorRef.current) return;
      const content = editorRef.current.innerText;
      setPreviewText(content);
      window.localStorage.setItem(STORAGE_KEY, content);
      setIsSynced(true);
    }, 250); 
  };

  const downloadFile = () => {
    const content = editorRef.current?.innerText || "";
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'memo.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      
      <header className="bg-white border-b px-4 py-3 flex justify-between items-center shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Edit3 size={18} className="text-indigo-600" /> SwiftMark
          </h1>
          <span className={`text-[10px] px-2 py-0.5 rounded-full transition-all duration-200 ${isSynced ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600 animate-pulse'}`}>
            {isSynced ? 'Ready' : 'Syncing...'}
          </span>
        </div>

        <div className="flex gap-2 text-slate-500">
          <button onClick={() => setIsPreview(!isPreview)} className="md:hidden p-2 bg-slate-100 rounded-lg text-indigo-600">
             {isPreview ? <Edit3 size={16} /> : <Eye size={16} />}
          </button>
          <button onClick={downloadFile} className="p-2 hover:bg-slate-100 rounded">
            <Download size={18} />
          </button>
          <button onClick={() => window.confirm('Clear all?') && (editorRef.current.innerText = '', setPreviewText(''))} className="p-2 hover:bg-red-50 text-red-400 rounded">
            <Trash2 size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden bg-white">
        <div className={`flex-1 overflow-y-auto border-r border-slate-100 transition-colors duration-300 ${isSynced ? 'bg-white' : 'bg-slate-50/30'} ${isPreview ? 'hidden md:block' : 'block'}`}>
          <div
            ref={editorRef}
            contentEditable="true"
            onInput={handleInput}
            className="w-full h-full p-6 outline-none font-mono text-sm leading-relaxed text-slate-700 min-h-full"
            spellCheck="false"
            autoComplete="off"
            autoCorrect="off"
            style={{ 
              whiteSpace: 'pre-wrap', 
              wordBreak: 'break-all',
              WebkitUserModify: 'read-write-plaintext-only'
            }}
          />
        </div>

        <div className={`flex-1 overflow-y-auto p-6 bg-white prose prose-slate prose-sm md:prose-base max-w-none transition-opacity duration-200 ${isSynced ? 'opacity-100' : 'opacity-70'} ${!isPreview ? 'hidden md:block' : 'block'}`}>
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
            {previewText}
          </ReactMarkdown>
        </div>
      </main>
    </div>
  );
};

export default App;