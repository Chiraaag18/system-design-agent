import React from 'react';
import { Target, Clock, DollarSign } from 'lucide-react';

export const SCENARIOS = [
  {
    id: "e-commerce",
    title: "Amazon Black Friday",
    description: "Design a checkout system capable of absorbing a massive flash-sale spike. Latency is critical.",
    target_rps: 10000,
    sla_latency_ms: 200,
    sla_budget_usd: 5000
  },
  {
    id: "twitter-feed",
    title: "Twitter Fan-Out",
    description: "Design an asynchronous message ingestion and fan-out architecture. It must be cheap.",
    target_rps: 50000,
    sla_latency_ms: 1000,
    sla_budget_usd: 3000
  }
];

export default function ScenarioModal({ onSelect }: { onSelect: (scenario: any) => void }) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center">
      <div className="bg-[#0d1117] border border-[#30363d] rounded-xl shadow-2xl p-6 w-[600px] flex flex-col gap-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white tracking-widest">THE PROVING GROUNDS</h2>
          <p className="text-gray-400 text-sm mt-2">Select a mission to begin architecture design.</p>
        </div>

        <div className="flex flex-col gap-4">
          {SCENARIOS.map(s => (
            <div 
              key={s.id} 
              className="bg-[#161b22] border border-[#30363d] hover:border-blue-500 rounded-lg p-4 cursor-pointer transition-all group"
              onClick={() => onSelect(s)}
            >
              <h3 className="text-lg font-bold text-blue-400 group-hover:text-blue-300">{s.title}</h3>
              <p className="text-gray-300 text-sm mt-1">{s.description}</p>
              
              <div className="flex gap-6 mt-4 border-t border-[#30363d] pt-3">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Target size={14} className="text-green-500" />
                  <span>Target: {s.target_rps.toLocaleString()} RPS</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Clock size={14} className="text-yellow-500" />
                  <span>SLA: {s.sla_latency_ms}ms</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <DollarSign size={14} className="text-red-500" />
                  <span>Budget: ${s.sla_budget_usd.toLocaleString()}/mo</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
