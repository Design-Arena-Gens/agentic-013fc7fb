"use client";
import React, { useEffect, useMemo, useRef, useState } from 'react';

export type TerminalCommand = {
  input: string;
  output?: string;
  type?: 'info' | 'error' | 'success';
};

type Context = {
  provider: string;
  model: string;
  apiKeys: Record<string, string>;
  sendPrompt: (messages: { role: 'system' | 'user'; content: string }[]) => Promise<string>;
  generateReactApp: (spec: string) => Promise<{ files: Record<string, string>; raw: string }>;
  listFiles: () => string[];
  openFile: (path: string) => string | undefined;
  setFile: (path: string, content: string) => void;
  downloadZip: () => void;
  setProvider: (p: string) => void;
  setModel: (m: string) => void;
};

const HELP = `Commands:\n\
help                                 Show help\n\
provider <name>                      Set provider (openai|gemini|openrouter|deepseek|anthropic)\n\
model <name>                         Set model id\n\
key <provider> <apiKey>              Set API key locally\n\
prompt <text>                        Send a prompt and print response\n\
reactgen <spec>                      Generate React app files from spec\n\
ls                                    List files\n\
open <path>                          Show file content\n\
write <path> <base64>                Write file content (base64)\n\
preview                               Focus preview pane\n\
download                              Download project ZIP\n\
clear                                 Clear terminal`;

export function Terminal({ ctx }: { ctx: Context }) {
  const [history, setHistory] = useState<TerminalCommand[]>([{ input: 'help', output: HELP, type: 'info' }]);
  const [current, setCurrent] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [history]);

  async function run(input: string) {
    const parts = input.trim().split(/\s+/);
    const cmd = parts[0]?.toLowerCase();
    const args = parts.slice(1);

    const append = (entry: TerminalCommand) => setHistory(prev => [...prev, entry]);

    try {
      switch (cmd) {
        case 'help':
          append({ input, output: HELP, type: 'info' });
          break;
        case 'provider':
          if (!args[0]) throw new Error('Usage: provider <name>');
          ctx.setProvider(args[0]);
          append({ input, output: `Provider set to ${args[0]}`, type: 'success' });
          break;
        case 'model':
          if (!args[0]) throw new Error('Usage: model <name>');
          ctx.setModel(args.join(' '));
          append({ input, output: `Model set to ${args.join(' ')}`, type: 'success' });
          break;
        case 'key': {
          const [prov, ...rest] = args;
          if (!prov || rest.length === 0) throw new Error('Usage: key <provider> <apiKey>');
          const key = rest.join(' ');
          const keys = JSON.parse(localStorage.getItem('providerKeys') || '{}');
          keys[prov] = key; localStorage.setItem('providerKeys', JSON.stringify(keys));
          append({ input, output: `Key stored for ${prov}`, type: 'success' });
          break;
        }
        case 'prompt': {
          const text = input.slice('prompt'.length).trim();
          if (!text) throw new Error('Usage: prompt <text>');
          append({ input, output: 'Thinking...', type: 'info' });
          const out = await ctx.sendPrompt([
            { role: 'system', content: 'You are an expert code assistant.' },
            { role: 'user', content: text },
          ]);
          append({ input, output: out, type: 'info' });
          break;
        }
        case 'reactgen': {
          const spec = input.slice('reactgen'.length).trim();
          if (!spec) throw new Error('Usage: reactgen <spec>');
          append({ input, output: 'Generating React app ...', type: 'info' });
          const result = await ctx.generateReactApp(spec);
          append({ input, output: `Generated files:\n${Object.keys(result.files).join('\n')}`, type: 'success' });
          break;
        }
        case 'ls': {
          append({ input, output: ctx.listFiles().join('\n'), type: 'info' });
          break;
        }
        case 'open': {
          const p = args[0]; if (!p) throw new Error('Usage: open <path>');
          const c = ctx.openFile(p); if (c == null) throw new Error('File not found');
          append({ input, output: c, type: 'info' });
          break;
        }
        case 'write': {
          const p = args[0]; const b64 = args[1];
          if (!p || !b64) throw new Error('Usage: write <path> <base64>');
          const content = atob(b64);
          ctx.setFile(p, content);
          append({ input, output: `Wrote ${p}`, type: 'success' });
          break;
        }
        case 'preview':
          append({ input, output: 'Preview focused', type: 'info' });
          document.getElementById('preview-pane')?.scrollIntoView({ behavior: 'smooth' });
          break;
        case 'download':
          ctx.downloadZip();
          append({ input, output: 'Downloading project.zip ...', type: 'success' });
          break;
        case 'clear':
          setHistory([]);
          break;
        default:
          append({ input, output: `Unknown command: ${cmd}. Type 'help'.`, type: 'error' });
      }
    } catch (e: any) {
      setHistory(prev => [...prev, { input, output: e.message || String(e), type: 'error' }]);
    }
  }

  return (
    <div className="panel p-3 h-full flex flex-col">
      <div className="text-sm text-slate-400 mb-2">Online CLI</div>
      <div className="flex-1 overflow-auto text-sm font-mono">
        {history.map((h, i) => (
          <div key={i} className="mb-2">
            <div className="text-cyan-300">$ {h.input}</div>
            {h.output && (
              <pre className={h.type === 'error' ? 'text-red-400' : h.type === 'success' ? 'text-green-300' : 'text-slate-200'}>
                {h.output}
              </pre>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="mt-2" onSubmit={(e) => { e.preventDefault(); const v = current; setCurrent(''); run(v); }}>
        <input autoFocus className="input w-full" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="Type a command, e.g., reactgen A todo app with filters" />
      </form>
    </div>
  );
}
