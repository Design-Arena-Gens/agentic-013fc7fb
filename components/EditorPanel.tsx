"use client";
import React from 'react';

type Props = {
  files: Record<string, string>;
  activePath: string | null;
  onSelect: (p: string) => void;
  onChange: (p: string, c: string) => void;
};

export function EditorPanel({ files, activePath, onSelect, onChange }: Props) {
  const paths = Object.keys(files).sort();
  const content = activePath ? files[activePath] : '';

  return (
    <div className="panel p-3 h-full flex gap-3">
      <div className="w-60 border-r border-slate-800 pr-2 overflow-auto">
        <div className="text-sm text-slate-400 mb-2">Files</div>
        <ul className="text-sm">
          {paths.map(p => (
            <li key={p}>
              <button className={`w-full text-left px-2 py-1 rounded ${activePath === p ? 'bg-slate-800' : ''}`} onClick={() => onSelect(p)}>{p}</button>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex-1 flex flex-col">
        <div className="text-sm text-slate-400 mb-2">Editor</div>
        <textarea className="input w-full flex-1 font-mono" value={content} onChange={(e) => activePath && onChange(activePath, e.target.value)} />
      </div>
    </div>
  );
}
