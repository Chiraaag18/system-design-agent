import { Handle, Position } from 'reactflow';
import { Box } from 'lucide-react';

export default function BlobStorageNode({ data }: { data: any }) {
  const isFailed = data.status === 'failed';
  return (
    <div className={`px-4 py-2 shadow-lg rounded-md bg-[#161b22] border-2 ${isFailed ? 'border-red-500 animate-pulse' : 'border-emerald-500'} text-white min-w-[150px]`}>
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-emerald-500" />
      <div className="flex items-center gap-2">
        <Box className={isFailed ? 'text-red-500' : 'text-emerald-500'} size={16} />
        <div className="text-sm font-bold">Blob Storage (S3)</div>
      </div>
      <div className="text-xs text-gray-400 mt-1">{data.label || 'Object Storage'}</div>
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-emerald-500" />
    </div>
  );
}
