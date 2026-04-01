'use client';

import dynamic from 'next/dynamic';
import { useState, useCallback } from 'react';
import JSZip from 'jszip';
import { toast } from './Toaster';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-64 bg-gray-950 rounded-b-xl">
      <div className="flex items-center gap-2 text-gray-500 text-sm">
        <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        Loading editor...
      </div>
    </div>
  ),
});

interface FileOutput {
  filename: string;
  content: string;
}

interface CodeOutputProps {
  files: FileOutput[];
  isLoading?: boolean;
}

const LANGUAGE_MAP: Record<string, string> = {
  '.sh': 'shell',
  '.yml': 'yaml',
  '.yaml': 'yaml',
  '.json': 'json',
  '.conf': 'nginx',
  '.ts': 'typescript',
  '.js': 'javascript',
  Dockerfile: 'dockerfile',
};

function getLanguage(filename: string): string {
  const ext = filename.includes('.') ? '.' + filename.split('.').pop()! : filename;
  return LANGUAGE_MAP[ext] || LANGUAGE_MAP[filename] || 'shell';
}

function getFileIcon(filename: string): string {
  if (filename.endsWith('.sh'))   return '📜';
  if (filename.endsWith('.yml') || filename.endsWith('.yaml')) return '⚙️';
  if (filename.endsWith('.conf')) return '🌐';
  if (filename === 'Dockerfile')  return '🐳';
  return '📄';
}

export function CodeOutput({ files, isLoading }: CodeOutputProps) {
  const [activeTab, setActiveTab] = useState(0);

  const handleCopy = useCallback(async () => {
    if (!files[activeTab]) return;
    await navigator.clipboard.writeText(files[activeTab].content);
    toast('Copied to clipboard!', 'success');
  }, [files, activeTab]);

  const handleDownload = useCallback(() => {
    if (!files[activeTab]) return;
    const { filename, content } = files[activeTab];
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Downloaded ${filename}`, 'success');
  }, [files, activeTab]);

  const handleDownloadZip = useCallback(async () => {
    if (!files.length) return;
    const zip = new JSZip();
    files.forEach(f => zip.file(f.filename, f.content));
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'devops-scripts.zip';
    a.click();
    URL.revokeObjectURL(url);
    toast('Downloaded ZIP archive', 'success');
  }, [files]);

  if (isLoading) {
    return (
      <div className="code-output h-80 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Generating scripts...</span>
        </div>
      </div>
    );
  }

  if (!files.length) {
    return (
      <div className="code-output h-80 flex items-center justify-center">
        <div className="text-center text-gray-600">
          <div className="text-4xl mb-3">📝</div>
          <p className="text-sm font-medium">Output will appear here</p>
          <p className="text-xs mt-1">Fill in the form and click Generate</p>
        </div>
      </div>
    );
  }

  const currentFile = files[activeTab];

  return (
    <div className="code-output animate-fade-in-up">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-900 border-b border-gray-800">
        {/* Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {files.map((f, i) => (
            <button
              key={f.filename}
              onClick={() => setActiveTab(i)}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium
                transition-all duration-150 whitespace-nowrap
                ${i === activeTab
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-700/50'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'}
              `}
            >
              <span>{getFileIcon(f.filename)}</span>
              {f.filename}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 ml-3 shrink-0">
          <button onClick={handleCopy} className="btn-secondary text-xs py-1.5 px-3" title="Copy to clipboard">
            📋 Copy
          </button>
          <button onClick={handleDownload} className="btn-secondary text-xs py-1.5 px-3" title="Download file">
            ⬇️ Download
          </button>
          {files.length > 1 && (
            <button onClick={handleDownloadZip} className="btn-primary text-xs py-1.5 px-3" title="Download all as ZIP">
              📦 ZIP All
            </button>
          )}
        </div>
      </div>

      {/* Line count badge */}
      <div className="flex items-center gap-3 px-4 py-1.5 bg-gray-950/50 border-b border-gray-800/50 text-xs text-gray-600">
        <span>{getLanguage(currentFile.filename).toUpperCase()}</span>
        <span>•</span>
        <span>{currentFile.content.split('\n').length} lines</span>
        <span>•</span>
        <span>{(new Blob([currentFile.content]).size / 1024).toFixed(1)} KB</span>
      </div>

      {/* Monaco Editor */}
      <div className="monaco-container">
        <MonacoEditor
          height="500px"
          language={getLanguage(currentFile.filename)}
          value={currentFile.content}
          theme="vs-dark"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 13,
            lineHeight: 21,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontLigatures: true,
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: 'gutter',
            scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
          }}
        />
      </div>
    </div>
  );
}
