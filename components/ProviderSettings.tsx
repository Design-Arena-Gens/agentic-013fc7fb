"use client";
import React, { useEffect, useState } from 'react';

const PROVIDERS = [
  { id: 'openai', name: 'OpenAI' },
  { id: 'gemini', name: 'Google Gemini' },
  { id: 'openrouter', name: 'OpenRouter' },
  { id: 'deepseek', name: 'DeepSeek' },
  { id: 'anthropic', name: 'Anthropic' },
] as const;

type ProviderId = typeof PROVIDERS[number]['id'];

type Props = {
  provider: ProviderId;
  model: string;
  onProviderChange: (p: ProviderId) => void;
  onModelChange: (m: string) => void;
  onKeyChange: (p: ProviderId, key: string) => void;
};

export function ProviderSettings({ provider, model, onProviderChange, onModelChange, onKeyChange }: Props) {
  const [keys, setKeys] = useState<Record<ProviderId, string>>({
    openai: '', gemini: '', openrouter: '', deepseek: '', anthropic: ''
  });

  useEffect(() => {
    const stored = localStorage.getItem('providerKeys');
    if (stored) setKeys(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem('providerKeys', JSON.stringify(keys));
    onKeyChange(provider, keys[provider]);
  }, [keys, provider]);

  return (
    <div className="panel p-4 h-full flex flex-col">
      <div className="text-sm text-slate-300 mb-2">Provider</div>
      <select className="input mb-3" value={provider} onChange={(e) => onProviderChange(e.target.value as ProviderId)}>
        {PROVIDERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      <div className="text-sm text-slate-300 mb-2">Model</div>
      <input className="input mb-3" placeholder="e.g., gpt-4o-mini, gemini-1.5-pro, claude-3-5-sonnet" value={model} onChange={(e) => onModelChange(e.target.value)} />

      <div className="text-sm text-slate-300 mb-2">API Key</div>
      <input className="input" type="password" placeholder="Provider API Key (stored locally)" value={keys[provider]}
        onChange={(e) => setKeys(prev => ({ ...prev, [provider]: e.target.value }))} />

      <div className="mt-4 text-xs text-slate-400">
        Keys are stored in your browser only and forwarded per-request to the backend.
      </div>
    </div>
  );
}
