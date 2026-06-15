import { Users, Projector, Presentation, Video } from 'lucide-react';
import type { Room } from '@/types';

interface RoomHeaderProps {
  room: Room;
}

export default function RoomHeader({ room }: RoomHeaderProps) {
  return (
    <div className="bg-white border-b py-3 px-2 text-center">
      <div className="font-bold text-sm">{room.name}</div>
      <div className="flex items-center justify-center gap-1 text-xs text-gray-500 mt-1">
        <Users className="w-3.5 h-3.5" />
        <span>{room.capacity}人</span>
      </div>
      <div className="flex items-center justify-center gap-2 mt-2">
        <Projector
          className="w-4 h-4"
          style={{ color: room.hasProjector ? '#3b82f6' : '#d1d5db' }}
        />
        <Presentation
          className="w-4 h-4"
          style={{ color: room.hasWhiteboard ? '#10b981' : '#d1d5db' }}
        />
        <Video
          className="w-4 h-4"
          style={{ color: room.hasVideoConf ? '#8b5cf6' : '#d1d5db' }}
        />
      </div>
    </div>
  );
}
