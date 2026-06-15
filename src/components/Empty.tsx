import { CalendarX } from 'lucide-react';

export default function Empty() {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
        <CalendarX size={28} className="text-gray-400" />
      </div>
    </div>
  );
}
