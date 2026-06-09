import React from 'react';

export default function MetricsPanel({ 
  scenario, 
  isRunning,
  toggleSimulation, 
  currentCost, 
  currentLatency 
}: { 
  scenario: any, 
  isRunning: boolean,
  toggleSimulation: () => void, 
  currentCost: number, 
  currentLatency: number 
}) {
  if (!scenario) return null;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-[#161b22]/90 backdrop-blur-md border border-[#30363d] px-6 py-3 rounded-xl shadow-2xl flex items-center gap-8">
      
      <div className="flex flex-col">
        <span className="text-[10px] uppercase text-gray-500 font-bold tracking-widest">Active Mission</span>
        <span className="text-sm font-bold text-blue-400">{scenario.title}</span>
      </div>

      <div className="h-8 w-px bg-[#30363d]"></div>

      <div className="flex gap-6">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-gray-500 font-bold">Traffic SLA</span>
          <span className="text-sm font-bold text-white">{scenario.target_rps.toLocaleString()} RPS</span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-gray-500 font-bold">Latency</span>
          <span className={`text-sm font-bold ${currentLatency > scenario.sla_latency_ms ? 'text-red-500' : 'text-yellow-500'}`}>
            {currentLatency}ms <span className="text-gray-500 text-xs">/ {scenario.sla_latency_ms}ms</span>
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-gray-500 font-bold">Total Cost</span>
          <span className={`text-sm font-bold ${currentCost > scenario.sla_budget_usd ? 'text-red-500' : 'text-green-500'}`}>
            ${currentCost.toLocaleString()} <span className="text-gray-500 text-xs">/ ${scenario.sla_budget_usd.toLocaleString()}</span>
          </span>
        </div>
      </div>

      <div className="h-8 w-px bg-[#30363d]"></div>

      <button 
        onClick={toggleSimulation} 
        className={`${isRunning ? 'bg-red-600 hover:bg-red-500 animate-pulse' : 'bg-green-600 hover:bg-green-500'} text-white px-6 py-2 rounded shadow-md text-sm font-bold transition-all`}
      >
        {isRunning ? 'HALT SIMULATION' : 'INITIATE SIMULATION'}
      </button>

    </div>
  );
}
