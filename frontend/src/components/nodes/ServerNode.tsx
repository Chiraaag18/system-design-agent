import { Handle, Position } from 'reactflow';
import { Server } from 'lucide-react';

export default function ServerNode({ data }: { data: any }) {
  const isFailed = data.status === 'failed';
  const isDestroyed = data.status === 'destroyed';
  
  const borderColor = isDestroyed ? 'border-gray-800' : isFailed ? 'border-red-500 animate-pulse' : 'border-blue-500';
  const textColor = isDestroyed ? 'text-gray-600 line-through' : 'text-white';
  const iconColor = isDestroyed ? 'text-gray-700' : isFailed ? 'text-red-500' : 'text-blue-500';
  const bgColor = isDestroyed ? 'bg-[#0d1117]' : 'bg-[#161b22]';

  return (
    <div className={`px-4 py-2 shadow-lg rounded-md ${bgColor} border-2 ${borderColor} ${textColor} min-w-[150px]`}>
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-blue-500" />
      <div className="flex items-center gap-2">
        <Server className={iconColor} size={16} />
        <div className="text-sm font-bold">Compute Node</div>
      </div>
      <div className={`text-xs mt-1 ${isDestroyed ? 'text-gray-700' : 'text-gray-400'}`}>
        {isDestroyed ? 'OFFLINE (FIRE)' : data.label}
      </div>
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-blue-500" />
    </div>
  );
}
