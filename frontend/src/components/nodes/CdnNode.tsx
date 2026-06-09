import { Handle, Position } from 'reactflow';
import { Globe } from 'lucide-react';

export default function CdnNode({ data }: { data: any }) {
  const isFailed = data.status === 'failed';
  return (
    <div className={`px-4 py-2 shadow-lg rounded-md bg-[#161b22] border-2 ${isFailed ? 'border-red-500 animate-pulse' : 'border-indigo-500'} text-white min-w-[150px]`}>
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-indigo-500" />
      <div className="flex items-center gap-2">
        <Globe className={isFailed ? 'text-red-500' : 'text-indigo-500'} size={16} />
        <div className="text-sm font-bold">CDN Edge</div>
      </div>
      <div className="text-xs text-gray-400 mt-1">{data.label || 'Global Cache'}</div>
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-indigo-500" />
    </div>
  );
}
