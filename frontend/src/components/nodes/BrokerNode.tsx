import { Handle, Position } from 'reactflow';
import { Repeat } from 'lucide-react';

export default function BrokerNode({ data }: { data: any }) {
  const isFailed = data.status === 'failed';
  return (
    <div className={`px-4 py-2 shadow-lg rounded-md bg-[#161b22] border-2 ${isFailed ? 'border-red-500 animate-pulse' : 'border-yellow-500'} text-white min-w-[150px]`}>
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-yellow-500" />
      <div className="flex items-center gap-2">
        <Repeat className={isFailed ? 'text-red-500' : 'text-yellow-500'} size={16} />
        <div className="text-sm font-bold">Message Broker</div>
      </div>
      <div className="text-xs text-gray-400 mt-1">{data.label || 'Async Queue'}</div>
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-yellow-500" />
    </div>
  );
}
