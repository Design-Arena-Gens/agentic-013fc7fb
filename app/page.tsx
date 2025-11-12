"use client";
import React, { useMemo, useState } from 'react';
import { TopBar } from '@/components/TopBar';
import { ProviderSettings } from '@/components/ProviderSettings';
import { Terminal } from '@/components/Terminal';
import { EditorPanel } from '@/components/EditorPanel';
import { PreviewPanel } from '@/components/PreviewPanel';
import JSZip from 'jszip';

type Provider = 'openai' | 'gemini' | 'openrouter' | 'deepseek' | 'anthropic';

type Message = { role: 'system' | 'user'; content: string };

export default function HomePage() {
  const [provider, setProvider] = useState<Provider>('openai');
  const [model, setModel] = useState<string>('gpt-4o-mini');
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string | null>(null);

  function onKeyChange(p: Provider, key: string) {
    setApiKeys(prev => ({ ...prev, [p]: key }));
  }

  async function sendPrompt(messages: Message[]): Promise<string> {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-openai-key': apiKeys['openai'] || '',
        'x-gemini-key': apiKeys['gemini'] || '',
        'x-openrouter-key': apiKeys['openrouter'] || '',
        'x-deepseek-key': apiKeys['deepseek'] || '',
        'x-anthropic-key': apiKeys['anthropic'] || '',
      },
      body: JSON.stringify({ provider, model, messages })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Request failed');
    return data.text as string;
  }

  async function generateReactApp(spec: string) {
    const sys = 'Always output ONLY a single ```json code block containing an array of {"path": string, "content": string}. Ensure all paths start with "/". Target is a React app runnable via index.tsx. No explanations.';
    const user = `Create a React app from this spec: ${spec}`;
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-openai-key': apiKeys['openai'] || '',
        'x-gemini-key': apiKeys['gemini'] || '',
        'x-openrouter-key': apiKeys['openrouter'] || '',
        'x-deepseek-key': apiKeys['deepseek'] || '',
        'x-anthropic-key': apiKeys['anthropic'] || '',
      },
      body: JSON.stringify({ provider, model, mode: 'files-json', messages: [ { role: 'system', content: sys }, { role: 'user', content: user } ] })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Generation failed');
    const newFiles: Record<string, string> = data.files || {};
    const merged = { ...files, ...newFiles };
    setFiles(merged);
    if (!active && Object.keys(merged).length) setActive(Object.keys(merged)[0]);
    return { files: newFiles, raw: data.text as string };
  }

  function listFiles() { return Object.keys(files); }
  function openFile(p: string) { return files[p]; }
  function setFile(p: string, c: string) { setFiles(prev => ({ ...prev, [p]: c })); }

  async function downloadZip() {
    const zip = new JSZip();
    const folder = zip.folder('react-app')!;
    for (const [p, c] of Object.entries(files)) {
      folder.file(p.replace(/^\//, ''), c);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'project.zip'; a.click();
    URL.revokeObjectURL(a.href);
  }

  const ctx = useMemo(() => ({
    provider, model, apiKeys,
    sendPrompt, generateReactApp, listFiles, openFile, setFile, downloadZip,
    setProvider: (p: string) => setProvider(p as Provider),
    setModel: (m: string) => setModel(m),
  }), [provider, model, apiKeys, files]);

  return (
    <div className="p-4 max-w-[1400px] mx-auto">
      <TopBar onGenerateReact={async () => {
        await generateReactApp('The target app must be built in React and previewable in-browser. Include /index.html, /index.tsx, and /App.tsx.');
      }} onDownload={downloadZip} />

      <div className="grid grid-cols-12 gap-3 min-h-[720px]">
        <div className="col-span-3">
          <ProviderSettings provider={provider} model={model} onProviderChange={setProvider} onModelChange={setModel} onKeyChange={onKeyChange} />
        </div>
        <div className="col-span-4">
          <Terminal ctx={ctx} />
        </div>
        <div className="col-span-5 flex flex-col gap-3">
          <EditorPanel files={files} activePath={active} onSelect={setActive} onChange={setFile} />
          <PreviewPanel files={files} />
        </div>
      </div>

      <div className="mt-4 text-xs text-slate-500">
        Tip: Use the CLI command "reactgen {'<spec>'}" to scaffold a React app. Ensure your prompt states the target app must be in React to activate preview.
      </div>
    </div>
  );
}
