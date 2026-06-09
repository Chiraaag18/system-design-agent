import React from 'react';
import { Server, Database, Layers, Activity, Router, Repeat, Cpu, Box, Globe } from 'lucide-react';

export default function Sidebar() {
  const onDragStart = (event: React.DragEvent, nodeType: string, label: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/label', label);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-72 bg-[#0d1117] border-r border-[#30363d] h-screen p-4 flex flex-col gap-4 z-50 overflow-y-auto">
      <div className="text-sm font-bold text-gray-300 border-b border-[#30363d] pb-2 mb-2">HARDWARE PALETTE</div>
      
      {/* SECTION 1: Compute & Routing */}
      <div className="text-xs text-gray-500 font-semibold uppercase mt-2">Compute & Routing</div>
      
      <div 
        className="px-4 py-3 shadow-lg rounded-md bg-[#161b22] border-2 border-pink-500 text-white cursor-grab active:cursor-grabbing hover:bg-[#21262d] transition-all flex items-center gap-2"
        onDragStart={(e) => onDragStart(e, 'apiGateway', 'Routing & Auth')} draggable
      >
        <Router className="text-pink-500" size={16} />
        <span className="text-sm font-semibold">API Gateway</span>
      </div>

      <div 
        className="px-4 py-3 shadow-lg rounded-md bg-[#161b22] border-2 border-blue-500 text-white cursor-grab active:cursor-grabbing hover:bg-[#21262d] transition-all flex items-center gap-2"
        onDragStart={(e) => onDragStart(e, 'server', 'Capacity: 100 RPS')} draggable
      >
        <Server className="text-blue-500" size={16} />
        <span className="text-sm font-semibold">Compute Node</span>
      </div>

      <div 
        className="px-4 py-3 shadow-lg rounded-md bg-[#161b22] border-2 border-cyan-500 text-white cursor-grab active:cursor-grabbing hover:bg-[#21262d] transition-all flex items-center gap-2"
        onDragStart={(e) => onDragStart(e, 'worker', 'Stateless Compute')} draggable
      >
        <Cpu className="text-cyan-500" size={16} />
        <span className="text-sm font-semibold">Worker Node</span>
      </div>

      {/* SECTION 2: Storage & State */}
      <div className="text-xs text-gray-500 font-semibold uppercase mt-4">Storage & State</div>

      <div 
        className="px-4 py-3 shadow-lg rounded-md bg-[#161b22] border-2 border-purple-500 text-white cursor-grab active:cursor-grabbing hover:bg-[#21262d] transition-all flex items-center gap-2"
        onDragStart={(e) => onDragStart(e, 'database', 'Max Write: 500 RPS')} draggable
      >
        <Database className="text-purple-500" size={16} />
        <span className="text-sm font-semibold">Database</span>
      </div>

      <div 
        className="px-4 py-3 shadow-lg rounded-md bg-[#161b22] border-2 border-orange-500 text-white cursor-grab active:cursor-grabbing hover:bg-[#21262d] transition-all flex items-center gap-2"
        onDragStart={(e) => onDragStart(e, 'cache', 'Capacity: 2GB')} draggable
      >
        <Layers className="text-orange-500" size={16} />
        <span className="text-sm font-semibold">Cache (Redis)</span>
      </div>

      <div 
        className="px-4 py-3 shadow-lg rounded-md bg-[#161b22] border-2 border-emerald-500 text-white cursor-grab active:cursor-grabbing hover:bg-[#21262d] transition-all flex items-center gap-2"
        onDragStart={(e) => onDragStart(e, 'blob', 'Object Storage')} draggable
      >
        <Box className="text-emerald-500" size={16} />
        <span className="text-sm font-semibold">Blob Storage (S3)</span>
      </div>

      <div 
        className="px-4 py-3 shadow-lg rounded-md bg-[#161b22] border-2 border-indigo-500 text-white cursor-grab active:cursor-grabbing hover:bg-[#21262d] transition-all flex items-center gap-2"
        onDragStart={(e) => onDragStart(e, 'cdn', 'Global Cache')} draggable
      >
        <Globe className="text-indigo-500" size={16} />
        <span className="text-sm font-semibold">CDN Edge</span>
      </div>

      {/* SECTION 3: Asynchronous */}
      <div className="text-xs text-gray-500 font-semibold uppercase mt-4">Asynchronous</div>

      <div 
        className="px-4 py-3 shadow-lg rounded-md bg-[#161b22] border-2 border-yellow-500 text-white cursor-grab active:cursor-grabbing hover:bg-[#21262d] transition-all flex items-center gap-2"
        onDragStart={(e) => onDragStart(e, 'broker', 'Async Queue')} draggable
      >
        <Repeat className="text-yellow-500" size={16} />
        <span className="text-sm font-semibold">Message Broker</span>
      </div>
      
      <div className="mt-auto text-xs text-gray-500 italic pt-6">
        Drag hardware onto the grid to deploy.
      </div>
    </aside>
  );
}
