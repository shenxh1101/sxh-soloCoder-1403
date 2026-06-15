import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { useBookingStore } from '../../store/bookingStore';
import { getWeekDates, isSameDay, formatDate } from '../../utils/dateUtils';
import { generateAllICalContent, downloadICS } from '../../utils/exportUtils';
import type { Booking } from '../../types';
import { cn } from '../../lib/utils';

interface CalendarToolbarProps {
  view: 'day' | 'week';
  date: Date;
  onViewChange: (view: 'day' | 'week') => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export default function CalendarToolbar({ view, date, onViewChange, onPrev, onNext, onToday }: CalendarToolbarProps) {
  const { bookings, rooms, users } = useBookingStore();

  const handleExportICS = () => {
    let filteredBookings: Booking[];
    if (view === 'day') {
      filteredBookings = bookings.filter((b) => isSameDay(new Date(b.startTime), date));
    } else {
      const weekDates = getWeekDates(date);
      filteredBookings = bookings.filter((b) => {
        const bookingDate = new Date(b.startTime);
        return weekDates.some((d) => isSameDay(bookingDate, d));
      });
    }
    const content = generateAllICalContent(filteredBookings, rooms, users);
    const filename = view === 'day' ? `schedule_${formatDate(date)}` : `schedule_week_${formatDate(getWeekDates(date)[0])}`;
    downloadICS(content, filename);
  };

  const titleText = `${date.getFullYear()}年${date.getMonth() + 1}月`;

  return (
    <div className="bg-white rounded-lg p-3 shadow-sm mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-lg font-semibold text-gray-800 mr-2">{titleText}</span>
        <button
          onClick={onPrev}
          className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-600"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={onNext}
          className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-600"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <button
          onClick={onToday}
          className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors ml-2"
        >
          今天
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleExportICS}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <CalendarDays className="w-4 h-4" />
          导出ICS
        </button>
        <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
          <button
            onClick={() => onViewChange('day')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium transition-colors',
              view === 'day'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-50'
            )}
          >
            日视图
          </button>
          <button
            onClick={() => onViewChange('week')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium transition-colors border-l border-gray-300',
              view === 'week'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-50'
            )}
          >
            周视图
          </button>
        </div>
      </div>
    </div>
  );
}
