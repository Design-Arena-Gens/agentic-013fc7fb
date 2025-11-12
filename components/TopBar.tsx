"use client";
import React from 'react';

export function TopBar(props: { onGenerateReact: () => void; onDownload: () => void; }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="text-xl font-semibold">Agentic Code Creator</div>
      <div className="flex gap-2">
        <button className="button" title="Requires prompt to specify React app" onClick={props.onGenerateReact}>Generate React App</button>
        <button className="button" onClick={props.onDownload}>Download ZIP</button>
      </div>
    </div>
  );
}
