"use client";
import React from 'react';
import { SandpackProvider, SandpackPreview } from '@codesandbox/sandpack-react';

export function PreviewPanel({ files }: { files: Record<string, string> }) {
  const hasIndex = Object.keys(files).some(p => p.endsWith('index.tsx') || p.endsWith('index.jsx') || p.endsWith('App.tsx') || p.endsWith('App.jsx'));

  const template = 'react';
  const defaultFiles = hasIndex ? files : {
    '/App.tsx': `export default function App(){return <div style={{fontFamily:'sans-serif',padding:24}}>Create a React app using the CLI.</div>}`,
    '/index.tsx': `import React from 'react'; import {createRoot} from 'react-dom/client'; import App from './App'; const root = createRoot(document.getElementById('root')!); root.render(<App/>);`,
    '/index.html': `<!doctype html><html><head><meta charset=\"utf-8\"/><title>Preview</title></head><body><div id=\"root\"></div></body></html>`
  };

  return (
    <div className="panel p-3 h-full" id="preview-pane">
      <div className="text-sm text-slate-400 mb-2">Live Preview</div>
      <div className="h-[600px]">
        <SandpackProvider template={template} files={defaultFiles} options={{ activeFile: Object.keys(defaultFiles)[0], bundlerURL: undefined }}>
          <SandpackPreview showOpenInCodeSandbox={false} showRefreshButton style={{ height: '560px', background: '#0b0f17' }} />
        </SandpackProvider>
      </div>
    </div>
  );
}
