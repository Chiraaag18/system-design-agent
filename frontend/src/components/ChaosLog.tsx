"use client";
import React, { useEffect, useRef } from 'react';
import { Activity } from 'lucide-react';

export default function ChaosLog({ logs }: { logs: string[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="absolute bottom-4 left-4 w-[400px] bg-[#0d1117]/90 backdrop-blur-md border border-[#30363d] rounded-lg shadow-2xl overflow-hidden flex flex-col z-50">
      <div className="bg-[#161b22] px-4 py-2 flex items-center gap-2 border-b border-[#30363d]">
        <Activity size={16} className="text-red-500" />
        <span className="text-sm font-semibold text-gray-300">System Telemetry Log</span>
      </div>
      <div ref={scrollRef} className="h-[250px] overflow-y-auto p-4 flex flex-col gap-1">
        {logs.length === 0 && <span className="text-xs text-gray-600 italic">Awaiting simulation start...</span>}
        {logs.map((log, i) => (
          <div key={i} className="text-xs font-mono text-gray-400">
            {log.includes('CRITICAL') || log.includes('EXCEEDED') || log.includes('VIOLATION') || log.includes('ERROR') ? (
              <span className="text-red-400">{log}</span>
            ) : log.includes('stabilized') ? (
              <span className="text-green-400">{log}</span>
            ) : (
              log
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
