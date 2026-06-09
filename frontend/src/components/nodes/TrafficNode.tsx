import { Handle, Position } from 'reactflow';
import { Activity } from 'lucide-react';

export default function TrafficNode({ data }: { data: any }) {
  return (
    <div className="px-4 py-2 shadow-lg rounded-md bg-[#161b22] border-2 border-green-500 text-white min-w-[150px]">
      <div className="flex items-center gap-2">
        <Activity className="text-green-500" size={16} />
        <div className="text-sm font-bold">Traffic Source</div>
      </div>
      <div className="text-xs text-gray-400 mt-1">{data.label || '500 RPS'}</div>
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-green-500" />
    </div>
  );
}
